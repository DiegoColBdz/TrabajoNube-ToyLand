import json
import os
import traceback
from datetime import datetime
from typing import List, Dict
from pymongo import MongoClient

# Config MongoDB (defensivo para no caer en import)
MONGODB_URI = os.environ.get("MONGODB_URI")
MONGODB_DB = os.environ.get("MONGODB_DB", "ecommerce")

_client = None
db = None
try:
    if not MONGODB_URI:
        print("⚠️ MONGODB_URI no definida; la función no podrá escribir en MongoDB")
    else:
        _client = MongoClient(MONGODB_URI)
        db = _client[MONGODB_DB]
except Exception as e:
    print("❌ Error inicializando MongoClient:", repr(e))
    traceback.print_exc()
    db = None

def lambda_handler(event, context):
    """
    Trigger SQS con partial batch response.
    Retornar {'batchItemFailures': [{'itemIdentifier': messageId}, ...]}.
    """
    try:
        print("Raw event:", json.dumps(event))
    except Exception:
        print("Raw event no serializable")
    records = event.get("Records", []) or []
    print(f"📨 Recibidos {len(records)} mensajes de SQS")

    batch_item_failures: List[Dict[str, str]] = []

    if db is None:
        for r in records:
            batch_item_failures.append({"itemIdentifier": r.get("messageId")})
        print("⚠️ DB no inicializada; devolviendo batchItemFailures para todos los mensajes")
        return {"batchItemFailures": batch_item_failures}

    for idx, record in enumerate(records):
        mid = record.get("messageId")
        try:
            body = record.get("body") or "{}"
            print(f"[{idx}] body: {body}")
            payload = json.loads(body)

            order_id = payload.get("order_id")
            user_id  = payload.get("user_id")
            total    = payload.get("total")
            item_cnt = payload.get("item_count", 0)

            if not order_id or not user_id:
                print(f"[{idx}] ❌ payload incompleto: {payload}")
                batch_item_failures.append({"itemIdentifier": mid})
                continue

            notification = {
                "order_id": order_id,
                "user_id": user_id,
                "total": total,
                "item_count": item_cnt,
                "status": "new",
                "type": "order_created",
                "created_at": datetime.utcnow(),
                "read_at": None,
                "message": f"Nueva orden por ${float(total or 0):.2f}"
            }
            result = db.order_notifications.insert_one(notification)
            print(f"[{idx}] ✅ Notificación guardada: {result.inserted_id}")

        except Exception as e:
            print(f"[{idx}] ❌ Error procesando mensaje: {repr(e)}")
            traceback.print_exc()
            batch_item_failures.append({"itemIdentifier": mid})
            continue

    result = {"batchItemFailures": batch_item_failures}
    print("Resultado batch:", json.dumps(result))
    return result
