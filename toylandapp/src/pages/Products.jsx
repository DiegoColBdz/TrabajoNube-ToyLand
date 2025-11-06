// src/pages/Products.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import ProductCard from '../components/products/ProductCard';
import { useCart } from '../context/CartContext';
import { useProducts } from '../hooks/useProducts'; // NUEVO IMPORT
import { useContentful } from '../hooks/useContentful';
import { trackPageView } from '../utils/analytics';

const ProductsPage = () => {
  // CAMBIO: Usar useProducts en lugar de useContentful para productos
  const { products: productsData = [], loading: loadingProducts, error } = useProducts();
  
  // Categorías siguen viniendo de Contentful directamente
  const { data: categoriesData = [], loading: loadingCategories } = useContentful('category', false);
 
  const { category } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(category || null);
  const { addToCart } = useCart();

  // Filtrar y ordenar categorías activas
  const categories = [...categoriesData]
    .filter(cat => cat.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  // Trackear cuando se carga la página o cambia la categoría
  useEffect(() => {
    if (category) {
      // Si hay una categoría específica en la URL
      const categoryName = categories.find(cat => cat.slug === category)?.name || category;
      trackPageView('Productos', categoryName);
    } else {
      // Si es la página general de productos
      trackPageView('Productos', 'Todos');
    }
  }, [category, categories]);

  useEffect(() => {
    setSelectedCategory(category || null);
  }, [category]);

  // Filtrar productos por categoría y búsqueda
  const filteredProducts = productsData?.filter(product => {
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // NUEVO: Mostrar error si hay problemas conectando con Lambda
  if (error) {
    console.error('Error cargando productos:', error);
  }

  if (loadingProducts || loadingCategories) {
    return (
      <div className="py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
            Nuestros{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Productos
            </span>
          </h1>
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Cargando productos...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          Nuestros{' '}
          <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Productos
          </span>
        </h1>

        {/* NUEVO: Mostrar advertencia si hay error de conexión */}
        {error && (
          <div className="mb-4 p-4 bg-yellow-100 border border-yellow-400 text-yellow-700 rounded-lg">
            <p>⚠️ No se pudieron cargar los precios actualizados. Mostrando información básica.</p>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Buscar productos..."
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={selectedCategory || ''}
            onChange={(e) => setSelectedCategory(e.target.value || null)}
            className="px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
          >
            <option value="">Todas las categorías</option>
            {categories.map(category => (
              <option key={category.slug} value={category.slug}>
                {category.icon} {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Mostrar categoría actual si está filtrado */}
        {selectedCategory && (
          <div className="mb-6 text-center">
            <p className="text-gray-600">
              Mostrando productos de:{' '}
              <span className="font-semibold text-purple-600">
                {categories.find(cat => cat.slug === selectedCategory)?.name || selectedCategory}
              </span>
            </p>
          </div>
        )}

        {/* NUEVO: Debug info (quitar en producción) */}
        {productsData.length > 0 && (
          <div className="mb-4 text-xs text-gray-500">
            <p>Total productos cargados: {productsData.length}</p>
            <p>Productos filtrados: {filteredProducts.length}</p>
          </div>
        )}

        {/* Products Grid */}
        {filteredProducts?.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">😢</div>
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              No encontramos productos
            </h3>
            <p className="text-gray-500">
              Prueba con otros términos de búsqueda o categorías
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product, index) => (
              <ProductCard
                key={product._id || product.id || index}  // CAMBIO: Usar _id primero
                product={product}
                addToCart={addToCart}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductsPage;