from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from datetime import datetime
import os
from dotenv import load_dotenv
from functools import wraps

load_dotenv()

app = Flask(__name__)
CORS(app)

# Mongo
MONGODB_URI = os.getenv('MONGODB_URI')
MONGODB_DB = os.getenv('MONGODB_DB', 'ecommerce')
client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB]

# --- Seguridad por header ---
def require_api_key(fn):
    @wraps(fn)
    def _wrap(*args, **kwargs):
        expected = os.getenv('INTERNAL_API_KEY')
        provided = (request.headers.get('X-Internal-Api-Key')
                    or request.headers.get('x-internal-api-key')
                    or request.headers.get('X-API-Key'))
        if not expected or not provided or provided != expected:
            return jsonify({'error': 'Forbidden'}), 403
        return fn(*args, **kwargs)
    return _wrap

# --- Endpoints ---
@app.route('/health', methods=['GET'])
def health():
    try:
        client.admin.command('ping')
        return jsonify({'status': 'healthy', 'service': 'analytics-service', 'database': 'connected'})
    except Exception as e:
        return jsonify({'status': 'unhealthy', 'error': str(e)}), 500

@app.route('/analytics/sales/summary', methods=['GET'])
@require_api_key
def sales_summary():
    try:
        pipeline = [{'$group': {'_id': None, 'total_sales': {'$sum': '$total'}, 'total_orders': {'$sum': 1}}}]
        result = list(db.orders.aggregate(pipeline))
        return jsonify({
            'total_sales': result[0]['total_sales'] if result else 0,
            'total_orders': result[0]['total_orders'] if result else 0,
            'date': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/analytics/products/top', methods=['GET'])
@require_api_key
def top_products():
    try:
        pipeline = [
            {'$unwind': '$items'},
            {'$group': {
                '_id': '$items.product_id',
                'total_sold': {'$sum': '$items.qty'},
                'revenue': {'$sum': {'$multiply': ['$items.qty', '$items.unit_price']}}
            }},
            {'$sort': {'total_sold': -1}},
            {'$limit': 10}
        ]
        result = list(db.orders.aggregate(pipeline))
        return jsonify({'products': result, 'generated_at': datetime.now().isoformat()})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Opcional: para probar que el header llega (puedes borrarlo en prod)
@app.route('/test-security', methods=['GET'])
def test_security():
    hdrs = {k: ('***HIDDEN***' if 'key' in k.lower() else v) for k, v in dict(request.headers).items()}
    return jsonify({'ok': True, 'note': 'Add X-Internal-Api-Key in API Gateway', 'headers_received': hdrs})

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
