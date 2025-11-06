// src/components/home/FeaturedProducts.jsx
import React from 'react';
import ProductCard from '../products/ProductCard';
import { useProducts } from '../../hooks/useProducts'; // CAMBIO: Usar useProducts
import { useCart } from '../../context/CartContext';

const FeaturedProducts = () => {
  // CAMBIO: Usar useProducts en lugar de useContentful
  const { products: productsData = [], loading: loadingProducts, error } = useProducts();
  const { addToCart } = useCart();
  
  // Filtrar solo productos destacados con stock disponible
  const featuredProducts = productsData.filter(product => 
    product.featured === true && product.stock > 0 // CAMBIO: También verificar stock
  );
  
  // Mostrar skeleton mientras carga
  if (loadingProducts) {
    return (
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
            Productos{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Destacados
            </span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-white rounded-2xl shadow-lg p-4">
                  <div className="w-full h-48 bg-gray-300 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-300 rounded w-1/2 mb-4"></div>
                  <div className="h-8 bg-gray-300 rounded w-1/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  
  // Si no hay productos destacados
  if (featuredProducts.length === 0) {
    return (
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
            Productos{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Destacados
            </span>
          </h2>
          <p className="text-center text-gray-600">
            No hay productos destacados disponibles en este momento.
          </p>
          
          {/* NUEVO: Mostrar si es por falta de stock */}
          {productsData.some(p => p.featured && p.stock === 0) && (
            <p className="text-center text-gray-500 text-sm mt-2">
              Algunos productos destacados están temporalmente sin stock.
            </p>
          )}
        </div>
      </section>
    );
  }
  
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
          Productos{' '}
          <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Destacados
          </span>
        </h2>
        
        {/* NUEVO: Mostrar advertencia si hay error de conexión */}
        {error && (
          <div className="mb-4 p-3 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg text-center">
            <p className="text-sm">⚠️ Mostrando información básica del producto</p>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredProducts.slice(0, 6).map((product, index) => ( // CAMBIO: Limitar a 6 productos
            <ProductCard 
              key={product._id || product.id || `featured-${index}`} // CAMBIO: Usar _id primero
              product={product} 
              addToCart={addToCart}
            />
          ))}
        </div>
        
        {/* NUEVO: Información de debug (quitar en producción) */}
        {featuredProducts.length > 0 && (
          <div className="mt-4 text-center text-xs text-gray-400">
            Mostrando {Math.min(featuredProducts.length, 6)} de {featuredProducts.length} productos destacados
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedProducts;