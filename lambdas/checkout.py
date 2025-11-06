import boto3
import os, json
from datetime import datetime
from urllib.parse import unquote
from pymongo import MongoClient
from bson import ObjectId

# ======== Config =========
MONGODB_URI = os.environ["MONGODB_URI"]
MONGODB_DB  = os.environ.get("MONGODB_DB", "ecommerce")
SQS_QUEUE_URL = os.environ.get("SQS_QUEUE_URL")

client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB]
sqs_client = boto3.client('sqs')

# ======== Helpers =========
CORS_HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "Content-Type,Authorization,x-user-id",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
}

def resp(code: int, body: dict):
    return {"statusCode": code, "headers": CORS_HEADERS, "body": json.dumps(body, default=str)}

def _lower(d):
    if not isinstance(d, dict):
        return {}
    return { (k or "").lower(): v for k, v in d.items() }

def uid(event):
    # 1) Cognito
    try:
        sub = event["requestContext"]["authorizer"]["jwt"]["claims"]["sub"]
        if sub:
            return sub
    except Exception:
        pass

    # 2) Header x-user-id
    headers = _lower(event.get("headers") or {})
    user_id = headers.get("x-user-id") or headers.get("x_user_id")
    if user_id:
        return user_id

    # 3) Query string
    qs = _lower(event.get("queryStringParameters") or event.get("queryString") or {})
    user_id = qs.get("x-user-id") or qs.get("x_user_id") or qs.get("user_id") or qs.get("userid")
    if user_id:
        return user_id

    # 4) Body
    body = event.get("body")
    try:
        if isinstance(body, str):
            body = json.loads(body or "{}")
        elif body is None:
            body = {}
    except Exception:
        body = {}
    body_l = _lower(body if isinstance(body, dict) else {})
    user_id = body_l.get("user_id") or body.get("userId")
    if user_id:
        return user_id

    print("DEBUG headers:", event.get("headers"))
    print("DEBUG queryStringParameters:", event.get("queryStringParameters"))
    print("DEBUG body:", event.get("body"))

    return None

def get_json(event):
    body = event.get("body")
    if not body: return {}
    try:
        return json.loads(body)
    except Exception:
        return {}

def get_path_param(event, key):
    return (event.get("pathParameters") or {}).get(key)

def product_exists(pid: str):
    try:
        return db.products.find_one({"_id": ObjectId(pid)})
    except Exception:
        return None

def get_cart_doc(user_id: str):
    return db.carts.find_one({"user_id": user_id}) or {"user_id": user_id, "items": []}

# ======== Handlers: Cart =========
def list_cart(event):
    user_id = uid(event)
    if not user_id: return resp(401, {"error": "Unauthorized"})
    c = get_cart_doc(user_id)
    return resp(200, {"items": c.get("items", [])})

def clear_cart(event):
    user_id = uid(event)
    if not user_id: return resp(401, {"error": "Unauthorized"})
    db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": [], "updated_at": datetime.utcnow()}},
        upsert=True
    )
    return resp(200, {"items": []})

def add_item(event):
    user_id = uid(event)
    if not user_id: return resp(401, {"error": "Unauthorized"})
    body = get_json(event)
    pid = body.get("product_id")
    delta = int(body.get("qty_delta", 1))
    if not pid: return resp(400, {"error": "missing product_id"})

    p = product_exists(pid)
    if not p: return resp(400, {"error": "Producto no existe"})

    c = get_cart_doc(user_id)
    items = c.get("items", [])
    found = next((i for i in items if i["product_id"] == pid), None)
    new_qty = (found["qty"] + delta) if found else max(delta, 0)

    new_qty = max(0, min(new_qty, p.get("stock", 0)))
    items = [i for i in items if i["product_id"] != pid]
    if new_qty > 0:
        items.append({"product_id": pid, "qty": new_qty})

    db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": items, "updated_at": datetime.utcnow()}},
        upsert=True
    )
    return resp(200, {"items": items})

def put_item(event):
    user_id = uid(event)
    if not user_id: return resp(401, {"error": "Unauthorized"})
    pid = get_path_param(event, "product_id")
    body = get_json(event)
    if not pid: return resp(400, {"error": "missing product_id"})

    qty = int(body.get("qty", 0))
    p = product_exists(pid)
    if not p: return resp(400, {"error": "Producto no existe"})

    qty = max(0, min(qty, p.get("stock", 0)))
    c = get_cart_doc(user_id)
    items = [i for i in c.get("items", []) if i["product_id"] != pid]
    if qty > 0:
        items.append({"product_id": pid, "qty": qty})

    db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": items, "updated_at": datetime.utcnow()}},
        upsert=True
    )
    return resp(200, {"items": items})

def delete_item(event):
    user_id = uid(event)
    if not user_id: return resp(401, {"error": "Unauthorized"})
    pid = get_path_param(event, "product_id")
    if not pid: return resp(400, {"error": "missing product_id"})

    c = get_cart_doc(user_id)
    items = [i for i in c.get("items", []) if i["product_id"] != pid]
    db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": items, "updated_at": datetime.utcnow()}},
        upsert=True
    )
    return resp(200, {"items": items})

# ======== Handler: Checkout =========
def checkout(event):
    user_id = uid(event)
    if not user_id: return resp(401, {"error": "Unauthorized"})

    c = get_cart_doc(user_id)
    items = c.get("items", [])
    if not items:
        return resp(400, {"error": "Carrito vacío"})

    try:
        ids = [ObjectId(i["product_id"]) for i in items]
    except Exception:
        return resp(400, {"error": "product_id inválido"})

    products = list(db.products.find({"_id": {"$in": ids}}))
    pmap = {str(p["_id"]): p for p in products}

    total = 0
    for it in items:
        p = pmap.get(it["product_id"])
        if not p:
            return resp(400, {"error": f"Producto no existe {it['product_id']}"})
        if p.get("stock", 0) < it["qty"]:
            return resp(409, {"error": f"Stock insuficiente para SKU {p.get('sku','?')}"})
        total += p["price"] * it["qty"]

    now = datetime.utcnow()
    order_doc = {
        "user_id": user_id,
        "items": [{
            "product_id": it["product_id"],
            "qty": it["qty"],
            "unit_price": pmap[it["product_id"]]["price"],
            "subtotal": pmap[it["product_id"]]["price"] * it["qty"]
        } for it in items],
        "total": total,
        "status": "pending_payment",
        "created_at": now,
        "updated_at": now
    }
    ins = db.orders.insert_one(order_doc)
    order_id = ins.inserted_id

    # Reservar stock + movimiento de inventario
    for it in items:
        db.products.update_one(
            {"_id": ObjectId(it["product_id"]), "stock": {"$gte": it["qty"]}},
            {"$inc": {"stock": -it["qty"]}}
        )
        db.inventory_movements.insert_one({
            "product_id": ObjectId(it["product_id"]),
            "qty": it["qty"],
            "type": "reserve",
            "order_id": order_id,
            "created_at": now
        })

    # Limpiar carrito
    db.carts.update_one(
        {"user_id": user_id},
        {"$set": {"items": [], "updated_at": now}},
        upsert=True
    )

    # Enviar notificación a SQS
    try:
        if SQS_QUEUE_URL:
            sqs_client.send_message(
                QueueUrl=SQS_QUEUE_URL,
                MessageBody=json.dumps({
                    "order_id": str(order_id),
                    "user_id": user_id,
                    "total": total,
                    "item_count": len(items),
                    "timestamp": datetime.utcnow().isoformat()
                })
            )
            print(f"✅ Mensaje enviado a SQS para orden {order_id}")
        else:
            print("ℹ️ SQS_QUEUE_URL no configurada, se omite envío a SQS")
    except Exception as e:
        print(f"⚠️ Error enviando a SQS: {e}")

    return resp(201, {"order_id": str(order_id), "status": "pending_payment", "total": total})

# ======== Handlers: Products =========
def list_products_lite(event):
    """Endpoint para frontend - Solo datos transaccionales"""
    cur = db.products.find({}, {"contentful_id": 1, "price": 1, "stock": 1, "active": 1})
    items = [{"_id": str(p["_id"]), "contentful_id": p.get("contentful_id"),
              "price": p.get("price", 0), "stock": p.get("stock", 0), "active": p.get("active", True)} for p in cur]
    return resp(200, {"items": items})

def list_products_full(event):
    """Endpoint para AGENTE - Productos completos"""
    params = event.get("queryStringParameters") or {}
    category = params.get("category")
    min_stock = params.get("min_stock", "1")
    search = params.get("search")
    
    query = {"active": True}
    
    try:
        stock_val = int(min_stock)
        if stock_val > 0:
            query["stock"] = {"$gte": stock_val}
    except:
        query["stock"] = {"$gt": 0}
    
    if category:
        query["type"] = category
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    
    cursor = db.products.find(query).sort("name", 1)
    
    items = []
    for p in cursor:
        items.append({
            "_id": str(p["_id"]),
            "sku": p.get("sku", ""),
            "name": p.get("name", f"Producto {p.get('sku', 'N/A')}"),
            "description": p.get("description", ""),
            "category": p.get("type", "general"),
            "price": p.get("price", 0),
            "stock": p.get("stock", 0),
            "contentful_id": p.get("contentful_id")
        })
    
    return resp(200, {
        "items": items, 
        "count": len(items),
        "filters": {"category": category, "min_stock": min_stock, "search": search}
    })

# ======== Handlers: Notificaciones =========
def get_notifications(event):
    """GET /notifications - Obtiene notificaciones del usuario"""
    user_id = uid(event)
    if not user_id:
        return resp(401, {"error": "Unauthorized"})
    
    params = event.get("queryStringParameters") or {}
    unread_only = params.get("unread_only") == "true"
    limit = int(params.get("limit", 10))
    
    query = {"user_id": user_id}
    if unread_only:
        query["read_at"] = None
    
    notifications = list(
        db.order_notifications.find(query)
        .sort("created_at", -1)
        .limit(limit)
    )
    
    result = []
    for notif in notifications:
        result.append({
            "id": str(notif["_id"]),
            "order_id": notif.get("order_id"),
            "type": notif.get("type"),
            "message": notif.get("message"),
            "total": notif.get("total"),
            "item_count": notif.get("item_count"),
            "status": notif.get("status"),
            "created_at": notif.get("created_at"),
            "read_at": notif.get("read_at"),
            "is_read": notif.get("read_at") is not None
        })
    
    unread_count = db.order_notifications.count_documents({
        "user_id": user_id,
        "read_at": None
    })
    
    return resp(200, {
        "notifications": result,
        "unread_count": unread_count,
        "total": len(result)
    })

def mark_notification_read(event):
    """PUT /notifications/{notification_id}/read"""
    user_id = uid(event)
    if not user_id:
        return resp(401, {"error": "Unauthorized"})
    
    path_params = event.get("pathParameters") or {}
    notif_id = path_params.get("notification_id")
    
    if not notif_id:
        return resp(400, {"error": "notification_id requerido"})
    
    try:
        result = db.order_notifications.update_one(
            {"_id": ObjectId(notif_id), "user_id": user_id},
            {"$set": {"read_at": datetime.utcnow(), "status": "read"}}
        )
        
        if result.matched_count == 0:
            return resp(404, {"error": "Notificación no encontrada"})
        
        return resp(200, {"success": True})
    
    except Exception as e:
        print(f"Error marcando notificación: {e}")
        return resp(500, {"error": str(e)})

def mark_all_read(event):
    """PUT /notifications/read-all"""
    user_id = uid(event)
    if not user_id:
        return resp(401, {"error": "Unauthorized"})
    
    try:
        result = db.order_notifications.update_many(
            {"user_id": user_id, "read_at": None},
            {"$set": {"read_at": datetime.utcnow(), "status": "read"}}
        )
        
        return resp(200, {"success": True, "marked": result.modified_count})
    
    except Exception as e:
        print(f"Error marcando todas: {e}")
        return resp(500, {"error": str(e)})

# ======== Router =========
def handler(event, context):
    if (event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS"):
        return resp(200, {"ok": True})

    method = event.get("requestContext", {}).get("http", {}).get("method", "GET").upper()
    raw_path = event.get("rawPath", "")
    path = unquote(raw_path)

    try:
        # === CART ENDPOINTS ===
        if path == "/cart":
            if method == "GET":    return list_cart(event)
            if method == "DELETE": return clear_cart(event)

        if path == "/cart/items":
            if method == "POST":   return add_item(event)

        if path.startswith("/cart/items/"):
            pid = path.split("/cart/items/")[-1]
            event.setdefault("pathParameters", {})["product_id"] = pid
            if method == "PUT":    return put_item(event)
            if method == "DELETE": return delete_item(event)

        # === CHECKOUT ===
        if path == "/checkout" and method == "POST":
            return checkout(event)

        # === PRODUCTS ENDPOINTS ===
        if path == "/products" and method == "GET":
            return list_products_full(event)

        if path == "/products-lite" and method == "GET":
            return list_products_lite(event)

        # === NOTIFICACIONES ENDPOINTS ===
        if path == "/notifications" and method == "GET":
            return get_notifications(event)
        
        if path == "/notifications/read-all" and method == "PUT":
            return mark_all_read(event)
        
        if path.startswith("/notifications/") and path.endswith("/read") and method == "PUT":
            notif_id = path.split("/")[2]
            event.setdefault("pathParameters", {})["notification_id"] = notif_id
            return mark_notification_read(event)

        return resp(404, {"error": "Not found"})
    
    except Exception as e:
        print("UNHANDLED ERROR:", e)
        return resp(500, {"error": "Internal error"})

# ======== Alias para AWS Lambda =========
def lambda_handler(event, context):
    return handler(event, context)