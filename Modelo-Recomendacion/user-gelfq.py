#!/usr/bin/env python3
"""
Script para agregar órdenes simuladas al usuario user-gelfq
(Estructura intacta: CONFIG -> Productos -> Agrupar por tipo -> Usuarios faltantes -> Crear órdenes -> Movements -> Resumen)
"""

from pymongo import MongoClient
from datetime import datetime, timedelta
import random
from bson import ObjectId

# ========== CONFIGURACIÓN ==========
MONGODB_URI = "mongodb+srv://Administrador-Sage:WGFfIYF5nsjwr6eA@cluster0.4ov6uz4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"  # Reemplaza con tu URI
MONGODB_DB = "ecommerce"

client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB]

print("🚀 Agregando usuarios faltantes...\n")

# ========== 1. OBTENER PRODUCTOS ==========
products = list(db.products.find({"active": True, "stock": {"$gt": 0}}))
print(f"📦 Productos disponibles: {len(products)}")

# Agrupar por tipo
products_by_type = {}
for p in products:
    ptype = p.get('type', 'sin_categoria')  # Asegúrate que exista 'type' (si no, copia category->type antes)
    products_by_type.setdefault(ptype, []).append(p)

print(f"📊 Categorías: {list(products_by_type.keys())}\n")

# ========== 2. USUARIOS FALTANTES ==========
# Solo el usuario que necesitas, con perfil tipo "educador"
missing_users = [
    {
        "user_id": "user-gelfqp",
        "preferences": ["educativos", "construccion", "juegos"],
        "num_orders": 7
    }
]

# (Opcional) Fijar semilla para reproducibilidad
# random.seed(42)

# ========== 3. CREAR ÓRDENES ==========
for user_profile in missing_users:
    user_id = user_profile["user_id"]
    num_orders = user_profile["num_orders"]
    preferences = user_profile["preferences"]
    
    print(f"👤 Creando órdenes para {user_id}...")
    print(f"   Preferencias: {preferences}")
    print(f"   Órdenes a crear: {num_orders}")
    
    # Filtrar productos por preferencias (categorías)
    preferred_products = []
    for pref in preferences:
        if pref in products_by_type:
            preferred_products.extend(products_by_type[pref])
    
    if not preferred_products:
        print(f"   ⚠️ No hay productos activos con stock en categorías {preferences}")
        continue
    
    for i in range(num_orders):
        # Fecha aleatoria en los últimos 60 días (la Lambda mira 90 días, así que entran)
        days_ago = random.randint(5, 60)
        order_date = datetime.utcnow() - timedelta(days=days_ago)
        
        # Seleccionar 1-3 productos aleatorios (dominancia de educativos emerge por cantidad de ítems disponibles en esa categoría)
        num_items = random.randint(1, 3)
        selected = random.sample(preferred_products, min(num_items, len(preferred_products)))
        
        items = []
        total = 0.0
        
        for product in selected:
            qty = random.randint(1, 2)
            subtotal = float(product['price']) * qty
            total += subtotal
            
            items.append({
                "product_id": str(product['_id']),   # tu Lambda espera string aquí
                "qty": qty,
                "unit_price": float(product['price']),
                "subtotal": round(subtotal, 2)
            })
        
        order = {
            "user_id": user_id,
            "items": items,
            "total": round(total, 2),
            "status": "completed",
            "created_at": order_date,
            "updated_at": order_date
        }
        
        result = db.orders.insert_one(order)
        
        # Movimientos de inventario
        for item in items:
            db.inventory_movements.insert_one({
                "product_id": ObjectId(item['product_id']),
                "qty": item['qty'],
                "type": "sale",
                "order_id": result.inserted_id,
                "created_at": order_date
            })
        
        print(f"   ✅ Orden {i+1}/{num_orders} creada (${total:.2f})")
    
    print()

# ========== 4. RESUMEN ==========
print("=" * 60)
print("📊 RESUMEN FINAL")
print("=" * 60)

all_users = db.orders.distinct("user_id")
print(f"\n👥 Total usuarios con órdenes: {len(all_users)}")
for user in sorted(all_users):
    count = db.orders.count_documents({"user_id": user})
    print(f"   {user}: {count} órdenes")

total_orders = db.orders.count_documents({})
print(f"\n📦 Total órdenes en la BD: {total_orders}")

print("\n✅ ¡Usuarios agregados exitosamente!")
print("\n🎯 SIGUIENTE PASO: Probar el API con el usuario creado")
print("   curl 'https://TU_API_ID.execute-api.TU_REGION.amazonaws.com/recommendations?user_id=user-gelfq&limit=5'")
