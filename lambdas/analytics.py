from pymongo import MongoClient
from datetime import datetime
import json, os

MONGODB_URI = os.getenv("MONGODB_URI")
MONGODB_DB  = os.getenv("MONGODB_DB", "ecommerce")

client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB]

def _ok(body, status=200):
    return {
        "statusCode": status,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
        },
        "body": json.dumps(body, default=str)
    }

def _err(msg, status=500):
    return _ok({"error": msg}, status)

def _extract_path_method(event):
    # HTTP API (v2.0)
    if event.get("version") == "2.0":
        path   = event.get("rawPath") or ""
        method = (event.get("requestContext", {}).get("http", {}) or {}).get("method", "GET")
        stage  = event.get("requestContext", {}).get("stage", "")
    else:
        # REST API (v1.0)
        path   = event.get("path") or ""
        method = event.get("httpMethod", "GET")
        stage  = event.get("requestContext", {}).get("stage", "")

    # Normaliza: quita el stage si viene embebido (/prod/...)
    if stage and path.startswith(f"/{stage}/"):
        path = "/" + path.split("/", 2)[2]  # deja a partir del segundo slash
    elif stage and path == f"/{stage}":
        path = "/"

    return path, method

def lambda_handler(event, context):
    path, method = _extract_path_method(event)

    if path == "/health":
        try:
            client.admin.command("ping")
            return _ok({"status": "healthy", "service": "analytics-service", "database": "connected"})
        except Exception as e:
            return _err(str(e))

    if path == "/analytics/sales/summary" and method == "GET":
        try:
            pipeline = [{"$group": {"_id": None, "total_sales": {"$sum": "$total"}, "total_orders": {"$sum": 1}}}]
            result = list(db.orders.aggregate(pipeline))
            return _ok({
                "total_sales": result[0]["total_sales"] if result else 0,
                "total_orders": result[0]["total_orders"] if result else 0,
                "date": datetime.now().isoformat()
            })
        except Exception as e:
            return _err(str(e))

    if path == "/analytics/products/top" and method == "GET":
        try:
            pipeline = [
                {"$unwind": "$items"},
                {"$group": {
                    "_id": "$items.product_id",
                    "total_sold": {"$sum": "$items.qty"},
                    "revenue": {"$sum": {"$multiply": ["$items.qty", "$items.unit_price"]}}
                }},
                {"$sort": {"total_sold": -1}},
                {"$limit": 10}
            ]
            result = list(db.orders.aggregate(pipeline))
            return _ok({"products": result, "generated_at": datetime.now().isoformat()})
        except Exception as e:
            return _err(str(e))

    return _ok({"ok": True, "message": "Analytics Lambda is running", "path": path, "method": method})
