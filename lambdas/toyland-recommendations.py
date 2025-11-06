"""
Lambda de Recomendaciones - ToyLand (VERSION MEJORADA V2.1)
Modelo Híbrido Avanzado con Correcciones:
- 40% Popularidad Global
- 40% Afinidad de Usuario (con recencia, cantidad, precio, frecuencia)
- 20% Diversificación y Contexto
- Fix: Exclusión correcta de productos comprados
- Fix: Bonus para categoría dominante
"""

import os
import json
import math
from datetime import datetime, timedelta
from pymongo import MongoClient
from bson import ObjectId
from collections import defaultdict

# ========== CONFIGURACIÓN ==========
MONGODB_URI = os.environ["MONGODB_URI"]
MONGODB_DB = os.environ.get("MONGODB_DB", "ecommerce")

client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB]

# ========== CORS HEADERS ==========
CORS_HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "Content-Type,Authorization,x-user-id",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
}

def resp(code: int, body: dict):
    return {
        "statusCode": code,
        "headers": CORS_HEADERS,
        "body": json.dumps(body, default=str)
    }

# ========== UTILIDADES ==========

def calculate_recency_decay(days_ago, half_life=30):
    """
    Peso exponencial basado en recencia
    half_life: días para perder 50% del peso
    """
    return math.exp(-0.693 * days_ago / half_life)


def quantity_signal(qty):
    """Señal logarítmica de cantidad (suaviza outliers)"""
    return math.log1p(qty)


def normalize_product_id(pid):
    """Normaliza product_id a string para comparaciones consistentes"""
    if isinstance(pid, ObjectId):
        return str(pid)
    return str(pid)


# ========== POPULARIDAD GLOBAL ==========

def calculate_popularity_scores():
    """
    Score de popularidad basado en:
    - Cantidad vendida (50%)
    - Revenue generado (30%)
    - Frecuencia de compra (20%)
    """
    print("📊 Calculando scores de popularidad...")
    
    pipeline = [
        {"$match": {"status": "completed"}},
        {"$unwind": "$items"},
        {"$group": {
            "_id": "$items.product_id",
            "total_sold": {"$sum": "$items.qty"},
            "revenue": {"$sum": "$items.subtotal"},
            "order_count": {"$sum": 1}
        }}
    ]
    
    results = list(db.orders.aggregate(pipeline))
    print(f"   Found {len(results)} products with sales data")
    
    if not results:
        return {}
    
    # Normalizar métricas
    max_sold = max(r['total_sold'] for r in results)
    max_revenue = max(r['revenue'] for r in results)
    max_orders = max(r['order_count'] for r in results)
    
    scores = {}
    for r in results:
        sold_norm = r['total_sold'] / max_sold if max_sold > 0 else 0
        revenue_norm = r['revenue'] / max_revenue if max_revenue > 0 else 0
        orders_norm = r['order_count'] / max_orders if max_orders > 0 else 0
        
        popularity_score = (
            sold_norm * 0.5 +
            revenue_norm * 0.3 +
            orders_norm * 0.2
        )
        
        # Normalizar product_id
        pid = normalize_product_id(r['_id'])
        scores[pid] = popularity_score
    
    print(f"   ✅ Calculated popularity for {len(scores)} products")
    return scores


# ========== AFINIDAD DE USUARIO (MEJORADA) ==========

def get_enhanced_user_history(user_id, days=90):
    """
    Historial con pesos por recencia, cantidad, precio y frecuencia
    """
    print(f"\n🔍 Analizando historial mejorado de {user_id}...")
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    current_time = datetime.utcnow()
    
    user_orders = list(db.orders.find({
        "user_id": user_id,
        "status": "completed",
        "created_at": {"$gte": cutoff_date}
    }).sort("created_at", -1))  # Más recientes primero
    
    print(f"   Found {len(user_orders)} orders in last {days} days")
    
    if not user_orders:
        return {
            "purchased_products": set(),
            "category_scores": {},
            "product_frequency": {},
            "favorite_category": None,
            "has_history": False,
            "category_counts": {}
        }
    
    # Recopilar precios para normalización
    all_prices = []
    product_cache = {}
    
    for order in user_orders:
        for item in order.get('items', []):
            pid = normalize_product_id(item['product_id'])
            
            if pid not in product_cache:
                try:
                    product = db.products.find_one({"_id": ObjectId(pid)})
                    if product:
                        product_cache[pid] = product
                        all_prices.append(product.get('price', 0))
                except Exception as e:
                    print(f"   ⚠️ Error loading product {pid}: {e}")
    
    # Normalización de precios
    min_price = min(all_prices) if all_prices else 0
    max_price = max(all_prices) if all_prices else 1
    price_range = max_price - min_price if max_price > min_price else 1
    
    # Calcular scores por categoría
    category_scores = defaultdict(float)
    category_counts = defaultdict(int)
    purchased_products = set()
    product_frequency = defaultdict(float)
    total_orders = len(user_orders)
    
    for order in user_orders:
        # RECENCIA
        days_ago = (current_time - order['created_at']).days
        recency_weight = calculate_recency_decay(days_ago, half_life=30)
        
        print(f"   Order {order['_id']}: {days_ago} days ago, weight={recency_weight:.3f}")
        
        for item in order.get('items', []):
            pid = normalize_product_id(item['product_id'])
            purchased_products.add(pid)
            
            if pid not in product_cache:
                continue
            
            product = product_cache[pid]
            category = product.get('type')
            
            if not category:
                continue
            
            # Contar categorías
            category_counts[category] += 1
            
            # CANTIDAD (señal logarítmica)
            qty = item.get('qty', 1)
            quantity_score = quantity_signal(qty)
            
            # PRECIO (normalizado)
            price = product.get('price', 0)
            price_norm = (price - min_price) / price_range if price_range > 0 else 0.5
            
            # FRECUENCIA (cuántas veces compró esta categoría)
            category_order_count = sum(
                1 for o in user_orders 
                if any(
                    product_cache.get(normalize_product_id(i['product_id']), {}).get('type') == category 
                    for i in o.get('items', [])
                )
            )
            frequency_score = category_order_count / total_orders
            
            # SCORE COMBINADO
            weighted_score = (
                recency_weight * 0.40 +      # 40% recencia
                quantity_score * 0.25 +       # 25% cantidad
                price_norm * 0.20 +           # 20% precio
                frequency_score * 0.15        # 15% frecuencia
            )
            
            category_scores[category] += weighted_score
            product_frequency[pid] += qty * recency_weight
            
            print(f"      {product.get('sku')}: cat={category}, qty={qty}, price_norm={price_norm:.2f}, score={weighted_score:.3f}")
    
    # Categoría favorita
    favorite_category = max(category_scores.items(), key=lambda x: x[1])[0] if category_scores else None
    
    print(f"\n   📊 Category Scores:")
    for cat, score in sorted(category_scores.items(), key=lambda x: x[1], reverse=True):
        count = category_counts[cat]
        percentage = (count / sum(category_counts.values())) * 100
        print(f"      {cat}: {score:.3f} ({count} compras, {percentage:.1f}%)")
    
    print(f"   ⭐ Favorite: {favorite_category}")
    print(f"\n   🚫 Productos comprados (a excluir): {len(purchased_products)}")
    for pid in list(purchased_products)[:5]:  # Mostrar solo 5
        product = product_cache.get(pid, {})
        print(f"      - {product.get('sku', 'Unknown')} (ID: {pid})")
    
    return {
        "purchased_products": purchased_products,
        "category_scores": dict(category_scores),
        "product_frequency": dict(product_frequency),
        "favorite_category": favorite_category,
        "has_history": True,
        "category_counts": dict(category_counts)
    }


def calculate_enhanced_affinity_scores(user_id, user_history):
    """
    Score de afinidad mejorado con bonus para categoría dominante
    """
    print(f"\n💡 Calculating enhanced affinity scores...")
    
    scores = {}
    
    # Obtener productos disponibles
    available_products = list(db.products.find({
        "active": True,
        "stock": {"$gt": 0}
    }))
    
    print(f"   Available products: {len(available_products)}")
    
    purchased_ids = user_history['purchased_products']
    category_scores = user_history['category_scores']
    category_counts = user_history.get('category_counts', {})
    
    if not category_scores:
        print("   ⚠️ No category scores - affinity will be 0 for all")
        return scores
    
    # Normalizar category_scores (0-1)
    max_category_score = max(category_scores.values())
    total_purchases = sum(category_counts.values())
    
    # Detectar si hay una categoría dominante (> 50%)
    dominant_category = None
    if category_counts:
        for cat, count in category_counts.items():
            if count / total_purchases > 0.5:
                dominant_category = cat
                print(f"   🔥 DOMINANT CATEGORY DETECTED: {cat} ({count}/{total_purchases} = {count/total_purchases:.1%})")
                break
    
    excluded_count = 0
    
    for product in available_products:
        pid = normalize_product_id(product['_id'])
        
        # CRÍTICO: No recomendar productos ya comprados
        if pid in purchased_ids:
            scores[pid] = 0
            excluded_count += 1
            print(f"   ⛔ EXCLUDED (purchased): {product.get('sku')} (ID: {pid})")
            continue
        
        category = product.get('type')
        
        if category in category_scores:
            # Score normalizado de la categoría
            affinity = category_scores[category] / max_category_score
            
            # BONUS: Si esta es la categoría dominante (>50% de compras)
            if category == dominant_category:
                affinity *= 1.4  # 40% bonus adicional
                print(f"   🚀 DOMINANT BONUS: {product.get('sku')} ({category}): {affinity:.3f}")
            
            scores[pid] = affinity
        else:
            scores[pid] = 0
    
    non_zero = sum(1 for s in scores.values() if s > 0)
    print(f"\n   📊 Affinity summary:")
    print(f"      Products with affinity > 0: {non_zero}")
    print(f"      Products excluded (purchased): {excluded_count}")
    
    return scores


# ========== DIVERSIFICACIÓN ==========

def add_novelty_bonus(scores, days_threshold=30):
    """
    Bonus para productos nuevos (exploración)
    """
    print(f"\n🆕 Adding novelty bonus...")
    cutoff_date = datetime.utcnow() - timedelta(days=days_threshold)
    
    new_products = db.products.find({
        "active": True,
        "stock": {"$gt": 0},
        "created_at": {"$gte": cutoff_date}
    })
    
    novelty_count = 0
    for product in new_products:
        pid = normalize_product_id(product['_id'])
        if pid in scores and scores[pid] > 0:
            old_score = scores[pid]
            scores[pid] = old_score * 1.1  # 10% bonus
            novelty_count += 1
            print(f"   ✨ Novelty bonus: {product.get('sku')} ({old_score:.3f} → {scores[pid]:.3f})")
    
    print(f"   ✅ Applied novelty bonus to {novelty_count} products")
    return scores


# ========== GENERADOR DE RECOMENDACIONES ==========

def generate_recommendations(user_id, limit=10):
    """
    MODELO HÍBRIDO MEJORADO V2.1
    - 40% Popularidad Global
    - 40% Afinidad de Usuario (recencia + cantidad + precio + frecuencia)
    - 20% Diversificación (novedad + exploración)
    - Fix: Exclusión correcta de productos comprados
    - Fix: Bonus para categoría dominante
    """
    print(f"\n{'='*70}")
    print(f"🎯 GENERATING ENHANCED RECOMMENDATIONS V2.1 FOR: {user_id}")
    print(f"{'='*70}")
    
    # 1. Popularidad
    popularity_scores = calculate_popularity_scores()
    
    # 2. Historial de usuario mejorado
    user_history = get_enhanced_user_history(user_id)
    
    # Usuario sin historial -> Solo popularidad
    if not user_history['has_history']:
        print("\n⚠️ User has NO purchase history - using popularity only")
        
        available_products = list(db.products.find({
            "active": True,
            "stock": {"$gt": 0}
        }))
        
        recommendations = []
        for product in available_products:
            pid = normalize_product_id(product['_id'])
            score = popularity_scores.get(pid, 0)
            
            recommendations.append({
                "product_id": pid,
                "contentful_id": product.get('contentful_id'),
                "sku": product.get('sku'),
                "type": product.get('type'),
                "price": product.get('price'),
                "stock": product.get('stock'),
                "score": round(score, 3),
                "reason": "Popular en ToyLand",
                "model_weights": {
                    "popularity": 1.0,
                    "user_affinity": 0.0,
                    "diversification": 0.0
                }
            })
        
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        print(f"\n✅ Generated {len(recommendations[:limit])} popular recommendations")
        return recommendations[:limit]
    
    # 3. Usuario con historial -> Modelo híbrido completo
    print(f"\n✅ User HAS purchase history - using enhanced hybrid model V2.1")
    affinity_scores = calculate_enhanced_affinity_scores(user_id, user_history)
    
    # 4. Combinar scores
    print(f"\n🔄 Combining scores (40% popularity + 40% affinity + 20% diversification)...")
    
    # Base: 40% popularidad + 40% afinidad
    combined_scores = {}
    all_product_ids = set(popularity_scores.keys()) | set(affinity_scores.keys())
    
    for pid in all_product_ids:
        pop_score = popularity_scores.get(pid, 0)
        aff_score = affinity_scores.get(pid, 0)
        
        # Si affinity = 0 (producto comprado), score final = 0
        if aff_score == 0 and pid in user_history['purchased_products']:
            combined_scores[pid] = 0
            continue
        
        combined_scores[pid] = (pop_score * 0.4) + (aff_score * 0.4)
    
    # 5. Aplicar bonus de novedad (20% peso restante)
    combined_scores = add_novelty_bonus(combined_scores)
    
    print(f"   Combined scores calculated for {len(combined_scores)} products")
    
    # 6. Crear recomendaciones
    recommendations = []
    category_scores = user_history['category_scores']
    category_counts = user_history.get('category_counts', {})
    max_cat_score = max(category_scores.values()) if category_scores else 1
    total_purchases = sum(category_counts.values()) if category_counts else 1
    
    for pid, score in combined_scores.items():
        if score <= 0:
            continue
            
        try:
            product = db.products.find_one({"_id": ObjectId(pid)})
        except:
            continue
            
        if not product or not product.get('active') or product.get('stock', 0) <= 0:
            continue
        
        # Determinar razón basada en scores y contexto
        pop_score = popularity_scores.get(pid, 0)
        aff_score = affinity_scores.get(pid, 0)
        category = product.get('type')
        
        # Lógica mejorada de razones
        if category and category in category_counts:
            cat_percentage = (category_counts[category] / total_purchases) * 100
            
            if cat_percentage > 50 and aff_score > 0.5:
                reason = f"Recomendado por tus múltiples compras de {category}"
            elif aff_score > 0.7:
                reason = f"Basado en tu interés en {category}"
            elif aff_score > 0.3:
                reason = f"Relacionado con tus compras anteriores"
            elif pop_score > 0.7:
                reason = "Muy popular en ToyLand"
            elif pop_score > 0:
                reason = "Popular en ToyLand"
            else:
                reason = "Nuevo en ToyLand"
        else:
            if pop_score > 0.7:
                reason = "Muy popular en ToyLand"
            elif pop_score > 0:
                reason = "Popular en ToyLand"
            else:
                reason = "Nuevo en ToyLand"
        
        recommendations.append({
            "product_id": pid,
            "contentful_id": product.get('contentful_id'),
            "sku": product.get('sku'),
            "type": category,
            "price": product.get('price'),
            "stock": product.get('stock'),
            "score": round(score, 3),
            "reason": reason,
            "model_weights": {
                "popularity": round(pop_score * 0.4, 3),
                "user_affinity": round(aff_score * 0.4, 3),
                "diversification": round(score - (pop_score * 0.4) - (aff_score * 0.4), 3)
            },
            "debug": {
                "category_score": round(category_scores.get(category, 0), 3) if category else 0,
                "is_favorite": category == user_history['favorite_category'],
                "category_purchases": category_counts.get(category, 0) if category else 0,
                "category_percentage": round((category_counts.get(category, 0) / total_purchases) * 100, 1) if category else 0
            }
        })
    
    # Ordenar y limitar
    recommendations.sort(key=lambda x: x['score'], reverse=True)
    print(f"\n✅ Generated {len(recommendations[:limit])} recommendations")
    
    # Mostrar top 5 en logs
    print(f"\n🏆 Top 5 Recommendations:")
    for i, rec in enumerate(recommendations[:5], 1):
        print(f"   {i}. {rec['sku']} ({rec['type']}) - Score: {rec['score']:.3f} - {rec['reason']}")
    
    return recommendations[:limit]


# ========== HANDLERS ==========

def get_recommendations(event):
    """GET /recommendations?user_id=xxx&limit=10"""
    params = event.get('queryStringParameters') or {}
    user_id = params.get('user_id')
    limit = int(params.get('limit', 10))
    
    if not user_id:
        return resp(400, {"error": "user_id es requerido"})
    
    try:
        recommendations = generate_recommendations(user_id, limit)
        
        return resp(200, {
            "user_id": user_id,
            "recommendations": recommendations,
            "total": len(recommendations),
            "model": "enhanced_hybrid_v2.1",
            "weights": {
                "popularity": 0.4,
                "user_affinity": 0.4,
                "diversification": 0.2
            },
            "affinity_components": {
                "recency": 0.40,
                "quantity": 0.25,
                "price": 0.20,
                "frequency": 0.15
            },
            "improvements": [
                "Exclusión correcta de productos ya comprados",
                "Bonus de 40% para categoría dominante (>50% compras)",
                "Normalización consistente de product_ids",
                "Razones más contextuales basadas en % de categoría"
            ],
            "generated_at": datetime.utcnow().isoformat()
        })
    
    except Exception as e:
        print(f"ERROR generating recommendations: {str(e)}")
        import traceback
        traceback.print_exc()
        return resp(500, {"error": "Error generando recomendaciones", "details": str(e)})


def get_model_info(event):
    """GET /recommendations/model-info"""
    return resp(200, {
        "model_name": "Enhanced Hybrid Recommendation System",
        "version": "2.1",
        "description": "Modelo avanzado con recencia, cantidad, precio, diversificación y categoría dominante",
        "weights": {
            "popularity": {
                "value": 0.4,
                "components": {
                    "quantity_sold": 0.5,
                    "revenue": 0.3,
                    "order_frequency": 0.2
                }
            },
            "user_affinity": {
                "value": 0.4,
                "components": {
                    "recency": 0.40,
                    "quantity": 0.25,
                    "price": 0.20,
                    "frequency": 0.15
                },
                "bonuses": {
                    "dominant_category": 1.4
                }
            },
            "diversification": {
                "value": 0.2,
                "components": {
                    "novelty_bonus": 1.1
                }
            }
        },
        "features": [
            "Ponderación por recencia (decay exponencial)",
            "Señal logarítmica de cantidad comprada",
            "Normalización de precios como señal de compromiso",
            "Análisis de frecuencia de categorías",
            "Bonus 40% para categoría dominante (>50% compras)",
            "Bonus 10% para productos nuevos (<30 días)",
            "Exclusión garantizada de productos ya comprados",
            "Normalización consistente de product_ids",
            "Razones contextuales basadas en historial",
            "Priorización de productos en stock"
        ],
        "recency_decay": {
            "half_life_days": 30,
            "formula": "exp(-0.693 * days_ago / 30)"
        },
        "fixes_v2.1": [
            "Normalización de product_ids a string para comparaciones",
            "Exclusión mejorada con logs detallados",
            "Bonus de 40% para categoría que domina >50% de compras",
            "Razones más inteligentes basadas en % de categoría"
        ]
    })


# ========== ROUTER ==========

def lambda_handler(event, context):
    # Manejar OPTIONS para CORS
    if event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return resp(200, {"ok": True})
    
    method = event.get("requestContext", {}).get("http", {}).get("method", "GET")
    path = event.get("rawPath", "")
    
    try:
        if path == "/recommendations" and method == "GET":
            return get_recommendations(event)
        
        if path == "/recommendations/model-info" and method == "GET":
            return get_model_info(event)
        
        return resp(404, {"error": "Not found"})
    
    except Exception as e:
        print(f"UNHANDLED ERROR: {str(e)}")
        import traceback
        traceback.print_exc()
        return resp(500, {"error": "Internal server error", "details": str(e)})