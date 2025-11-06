import os
from pymongo import MongoClient

# ======== Config =========
MONGODB_URI = os.environ.get("MONGODB_URI", "mongodb+srv://Administrador-Sage:WGFfIYF5nsjwr6eA@cluster0.4ov6uz4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0")
MONGODB_DB = os.environ.get("MONGODB_DB", "ecommerce")

client = MongoClient(MONGODB_URI)
db = client[MONGODB_DB]

# ======== Datos de Productos =========
PRODUCTS_DATA = {
    "TOY-MEGA-0001": {
        "name": "Mega Bloks Torre de Construcción 200 Piezas",
        "description": "Bloques grandes de construcción ideales para manos pequeñas."
    },
    "TOY-MAGN-0002": {
        "name": "Set de Construcción Magnético",
        "description": "Bloques magnéticos con formas geométricas."
    },
    "TOY-BARB-0003": {
        "name": "Muñeca Barbie Fashion con Accesorios",
        "description": "Muñeca Barbie con 3 cambios de ropa, zapatos y accesorios de moda."
    },
    "TOY-BABY-0004": {
        "name": "Baby Alive Dulces Lágrimas",
        "description": "Muñeca interactiva que llora lágrimas reales."
    },
    "TOY-LOL-0005": {
        "name": "LOL Surprise Mega Pack",
        "description": "Pack sorpresa con muñeca LOL."
    },
    "TOY-HOTW-0006": {
        "name": "Hot Wheels Pista Mega Rally",
        "description": "Pista de carreras con loop gigante y lanzador."
    },
    "TOY-FIRE-0007": {
        "name": "Camión de Bomberos con Luces y Sonidos",
        "description": "Camión de rescate con escalera extensible."
    },
    "TOY-RC-0008": {
        "name": "Auto RC Drift Profesional",
        "description": "Auto a control remoto de alta velocidad."
    },
    "TOY-TAB-0009": {
        "name": "Tablet Educativa Bilingüe",
        "description": "Tablet interactiva con 60 actividades en español e inglés."
    },
    "TOY-SCI-0010": {
        "name": "Kit de Ciencias 100 Experimentos",
        "description": "Laboratorio científico completo con materiales para 100 experimentos."
    },
    "TOY-PUZ-0011": {
        "name": "Rompecabezas Educativo Sistema Solar",
        "description": "Puzzle 3D del sistema solar."
    },
    "TOY-JENG-0012": {
        "name": "Jenga Clásico Edición Gigante",
        "description": "Torre de bloques de madera de tamaño jumbo."
    },
    "TOY-MONO-0013": {
        "name": "Monopoly Edición Familiar",
        "description": "Juego de mesa clásico."
    },
    "TOY-UNO-0014": {
        "name": "UNO Flip Edición Especial",
        "description": "Juego de cartas UNO con doble cara."
    },
    "TOY-TRAM-0015": {
        "name": "Trampolín de Jardín 10 Pies",
        "description": "Trampolín con red de seguridad, escalera y cubierta protectora."
    },
    "TOY-SOAK-0016": {
        "name": "Pistola de Agua Super Soaker Gigante",
        "description": "Lanzador de agua de largo alcance (10 metros)."
    },
    "TOY-CASA-0017": {
        "name": "Set de Jardín con Casita de Juegos",
        "description": "Casa de juegos de plástico resistente con tobogán, mesa de picnic y área de escalada."
    }
}

# ======== Migración =========
def migrate_products():
    """
    Agrega name y description a productos existentes en MongoDB
    basándose en el SKU
    """
    print("🚀 Iniciando migración de productos...")
    print(f"📊 Total de productos a actualizar: {len(PRODUCTS_DATA)}\n")
    
    updated_count = 0
    not_found_count = 0
    error_count = 0
    
    for sku, data in PRODUCTS_DATA.items():
        try:
            # Buscar producto por SKU
            product = db.products.find_one({"sku": sku})
            
            if not product:
                print(f"⚠️  Producto no encontrado: {sku}")
                not_found_count += 1
                continue
            
            # Actualizar con name y description
            result = db.products.update_one(
                {"sku": sku},
                {"$set": {
                    "name": data["name"],
                    "description": data["description"]
                }}
            )
            
            if result.modified_count > 0:
                print(f"✅ Actualizado: {sku} -> {data['name']}")
                updated_count += 1
            else:
                print(f"ℹ️  Sin cambios: {sku} (ya tenía los datos)")
                
        except Exception as e:
            print(f"❌ Error actualizando {sku}: {str(e)}")
            error_count += 1
    
    # Resumen
    print("\n" + "="*60)
    print("📋 RESUMEN DE MIGRACIÓN")
    print("="*60)
    print(f"✅ Productos actualizados: {updated_count}")
    print(f"⚠️  Productos no encontrados: {not_found_count}")
    print(f"❌ Errores: {error_count}")
    print(f"📊 Total procesados: {len(PRODUCTS_DATA)}")
    print("="*60)

def verify_migration():
    """
    Verifica que los productos tengan name y description
    """
    print("\n🔍 Verificando migración...\n")
    
    products = db.products.find({})
    
    with_name = 0
    without_name = 0
    
    for p in products:
        if p.get("name") and p.get("description"):
            with_name += 1
            print(f"✅ {p['sku']}: {p['name'][:50]}...")
        else:
            without_name += 1
            print(f"❌ {p['sku']}: SIN NAME/DESCRIPTION")
    
    print(f"\n📊 Con name/description: {with_name}")
    print(f"📊 Sin name/description: {without_name}")

# ======== Ejecución =========
if __name__ == "__main__":
    print("🎮 MIGRACIÓN DE PRODUCTOS - JUGUETERÍA")
    print("="*60)
    
    # Verificar conexión
    try:
        db.command("ping")
        print("✅ Conexión a MongoDB exitosa\n")
    except Exception as e:
        print(f"❌ Error de conexión: {e}")
        exit(1)
    
    # Ejecutar migración
    migrate_products()
    
    # Verificar resultados
    verify_migration()
    
    print("\n✨ Proceso completado!")