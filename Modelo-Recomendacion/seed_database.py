#!/usr/bin/env python3
"""
Script de población de base de datos para ToyLand
Crea productos, usuarios simulados y órdenes históricas para el sistema de recomendaciones
"""

from pymongo import MongoClient
from datetime import datetime, timedelta
import random
from bson import ObjectId

# ========== CONFIGURACIÓN ==========
MONGODB_URI = "mongodb+srv://Administrador-Sage:WGFfIYF5nsjwr6eA@cluster0.4ov6uz4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"  # Reemplaza con tu URI
MONGODB_DB = "ecommerce"

# Conectar a MongoDB
client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB]

print("🚀 Iniciando población de base de datos ToyLand...")

# ========== 1. PRODUCTOS ==========
print("\n📦 Creando productos en MongoDB...")

products_data = [
    # CONSTRUCCIÓN
    {
        "sku": "TOY-MEGA-0001",
        "contentful_id": "7dqivLNUlF1jWqpPH4bqJQ",
        "price": 45.50,
        "stock": 25,
        "type": "construccion",
        "active": True
    },
    {
        "sku": "TOY-MAGN-0002",
        "contentful_id": "4xXFDvHD4aTSGkdwffcvnc",
        "price": 129.99,
        "stock": 15,
        "type": "construccion",
        "active": True
    },
    # MUÑECAS
    {
        "sku": "TOY-BARB-0003",
        "contentful_id": "3p1NacPY1nlOjeA18dotQf",
        "price": 34.99,
        "stock": 30,
        "type": "muñecas",
        "active": True
    },
    {
        "sku": "TOY-BABY-0004",
        "contentful_id": "iIA0RgvhxDSOcGU1AuKlU",
        "price": 67.50,
        "stock": 20,
        "type": "muñecas",
        "active": True
    },
    {
        "sku": "TOY-LOL-0005",
        "contentful_id": "3zysJWdSn4njWQx01wHb7b",
        "price": 29.99,
        "stock": 40,
        "type": "muñecas",
        "active": True
    },
    # VEHÍCULOS
    {
        "sku": "TOY-HOTW-0006",
        "contentful_id": "1s5hRxbSJxjpxs91qngApL",
        "price": 89.99,
        "stock": 18,
        "type": "vehiculos",
        "active": True
    },
    {
        "sku": "TOY-FIRE-0007",
        "contentful_id": "1qS5yHlAXf8dSwUMhwYSvB",
        "price": 54.99,
        "stock": 22,
        "type": "vehiculos",
        "active": True
    },
    {
        "sku": "TOY-RC-0008",
        "contentful_id": "1yZEuz5CiAFJO4Gq1aLfzu",
        "price": 149.99,
        "stock": 12,
        "type": "vehiculos",
        "active": True
    },
    # EDUCATIVOS
    {
        "sku": "TOY-TAB-0009",
        "contentful_id": "3j74ES13yeYtTxAxtKnrEf",
        "price": 39.99,
        "stock": 35,
        "type": "educativos",
        "active": True
    },
    {
        "sku": "TOY-SCI-0010",
        "contentful_id": "2mcC7V35GmMIQ4IY9Z4BJL",
        "price": 79.99,
        "stock": 16,
        "type": "educativos",
        "active": True
    },
    {
        "sku": "TOY-PUZ-0011",
        "contentful_id": "7vYkFvj4sZVwSQjYvPaBPU",
        "price": 34.50,
        "stock": 28,
        "type": "educativos",
        "active": True
    },
    # JUEGOS
    {
        "sku": "TOY-JENG-0012",
        "contentful_id": "4DrK7znKyfItWrJs8HPbTI",
        "price": 44.99,
        "stock": 24,
        "type": "juegos",
        "active": True
    },
    {
        "sku": "TOY-MONO-0013",
        "contentful_id": "7q6V21RW9WIGMH3T3xEYs8",
        "price": 49.99,
        "stock": 20,
        "type": "juegos",
        "active": True
    },
    {
        "sku": "TOY-UNO-0014",
        "contentful_id": "61fR7o5TnC7B1ZS4w5hYIM",
        "price": 19.99,
        "stock": 50,
        "type": "juegos",
        "active": True
    },
    # EXTERIOR
    {
        "sku": "TOY-TRAM-0015",
        "contentful_id": "60guZsqv0d1u4NyZ6owLY0",
        "price": 399.99,
        "stock": 8,
        "type": "exterior",
        "active": True
    },
    {
        "sku": "TOY-SOAK-0016",
        "contentful_id": "8RBGuyFMdCZossvzKfnF6",
        "price": 34.99,
        "stock": 45,
        "type": "exterior",
        "active": True
    },
    {
        "sku": "TOY-CASA-0017",
        "contentful_id": "2q77KcvDWfz3hJ1bSH3shi",
        "price": 599.99,
        "stock": 5,
        "type": "exterior",
        "active": True
    }
]

# Limpiar colección de productos
db.products.delete_many({})

# Insertar productos y guardar IDs
inserted_products = []
for product in products_data:
    result = db.products.insert_one(product)
    product['_id'] = result.inserted_id
    inserted_products.append(product)

print(f"✅ {len(inserted_products)} productos creados")

# ========== 2. USUARIOS SIMULADOS ==========
print("\n👥 Creando usuarios simulados con perfiles...")

users_profiles = [
    {
        "user_id": "user_parent_maria",
        "profile": "madre_familia",
        "preferences": ["educativos", "juegos", "construccion"],
        "age_interest": "3-10",
        "budget": "medio"
    },
    {
        "user_id": "user_parent_carlos",
        "profile": "padre_tech",
        "preferences": ["vehiculos", "construccion", "educativos"],
        "age_interest": "6-12",
        "budget": "alto"
    },
    {
        "user_id": "user_collector_ana",
        "profile": "coleccionista",
        "preferences": ["muñecas", "juegos"],
        "age_interest": "todas",
        "budget": "alto"
    },
    {
        "user_id": "user_parent_lucia",
        "profile": "madre_activa",
        "preferences": ["exterior", "educativos", "vehiculos"],
        "age_interest": "4-10",
        "budget": "medio"
    },
    {
        "user_id": "user_budget_pedro",
        "profile": "comprador_económico",
        "preferences": ["juegos", "construccion"],
        "age_interest": "5-12",
        "budget": "bajo"
    },
    {
        "user_id": "user_gift_sofia",
        "profile": "compradora_regalos",
        "preferences": ["muñecas", "vehiculos", "juegos"],
        "age_interest": "3-8",
        "budget": "medio"
    },
    {
        "user_id": "user_educator_miguel",
        "profile": "educador",
        "preferences": ["educativos", "construccion", "juegos"],
        "age_interest": "6-14",
        "budget": "alto"
    },
    {
        "user_id": "user_grandparent_rosa",
        "profile": "abuela",
        "preferences": ["muñecas", "juegos", "educativos"],
        "age_interest": "2-8",
        "budget": "medio"
    }
]

print(f"✅ {len(users_profiles)} perfiles de usuario definidos")

# ========== 3. ÓRDENES HISTÓRICAS ==========
print("\n📝 Generando órdenes históricas con patrones realistas...")

# Función para generar órdenes basadas en perfil
def generate_orders_for_user(user_profile, products, num_orders):
    orders = []
    now = datetime.utcnow()
    
    # Filtrar productos por preferencias
    preferred_products = [p for p in products if p['type'] in user_profile['preferences']]
    
    for i in range(num_orders):
        # Fecha aleatoria en los últimos 90 días
        days_ago = random.randint(1, 90)
        order_date = now - timedelta(days=days_ago)
        
        # Cantidad de items según perfil
        if user_profile['budget'] == 'alto':
            num_items = random.randint(2, 5)
        elif user_profile['budget'] == 'medio':
            num_items = random.randint(1, 3)
        else:
            num_items = random.randint(1, 2)
        
        # Seleccionar productos
        selected_products = random.sample(preferred_products, min(num_items, len(preferred_products)))
        
        items = []
        total = 0
        
        for product in selected_products:
            qty = random.randint(1, 3)
            subtotal = product['price'] * qty
            total += subtotal
            
            items.append({
                "product_id": str(product['_id']),
                "qty": qty,
                "unit_price": product['price'],
                "subtotal": subtotal
            })
        
        order = {
            "user_id": user_profile['user_id'],
            "items": items,
            "total": round(total, 2),
            "status": random.choice(["completed", "completed", "completed", "pending_payment"]),
            "created_at": order_date,
            "updated_at": order_date
        }
        
        orders.append(order)
    
    return orders

# Limpiar colecciones
db.orders.delete_many({})
db.inventory_movements.delete_many({})

# Generar órdenes para cada usuario
all_orders = []
for user_profile in users_profiles:
    # Usuarios más activos tienen más órdenes
    if user_profile['budget'] == 'alto':
        num_orders = random.randint(6, 10)
    else:
        num_orders = random.randint(3, 6)
    
    user_orders = generate_orders_for_user(user_profile, inserted_products, num_orders)
    all_orders.extend(user_orders)

# Insertar órdenes
order_ids = []
for order in all_orders:
    result = db.orders.insert_one(order)
    order_ids.append(result.inserted_id)
    
    # Crear inventory_movements para cada item
    for item in order['items']:
        if order['status'] == 'completed':
            movement_type = 'sale'
        else:
            movement_type = 'reserve'
        
        db.inventory_movements.insert_one({
            "product_id": ObjectId(item['product_id']),
            "qty": item['qty'],
            "type": movement_type,
            "order_id": result.inserted_id,
            "created_at": order['created_at']
        })

print(f"✅ {len(all_orders)} órdenes históricas creadas")
print(f"✅ {len(all_orders) * 2} movimientos de inventario registrados")

# ========== 4. ESTADÍSTICAS ==========
print("\n📊 RESUMEN DE DATOS GENERADOS:")
print(f"   • Productos: {db.products.count_documents({})}")
print(f"   • Usuarios: {len(users_profiles)}")
print(f"   • Órdenes: {db.orders.count_documents({})}")
print(f"   • Movimientos: {db.inventory_movements.count_documents({})}")

# Productos más vendidos
print("\n🏆 TOP 5 PRODUCTOS MÁS VENDIDOS:")
pipeline = [
    {"$match": {"status": "completed"}},
    {"$unwind": "$items"},
    {"$group": {
        "_id": "$items.product_id",
        "total_sold": {"$sum": "$items.qty"},
        "revenue": {"$sum": "$items.subtotal"}
    }},
    {"$sort": {"total_sold": -1}},
    {"$limit": 5}
]

top_products = list(db.orders.aggregate(pipeline))
for i, prod in enumerate(top_products, 1):
    product = db.products.find_one({"_id": ObjectId(prod['_id'])})
    print(f"   {i}. SKU {product['sku']} - {prod['total_sold']} unidades - ${prod['revenue']:.2f}")

print("\n✅ ¡Población de base de datos completada exitosamente!")
print("\n🎯 SIGUIENTE PASO: Implementar Lambda de Recomendaciones")