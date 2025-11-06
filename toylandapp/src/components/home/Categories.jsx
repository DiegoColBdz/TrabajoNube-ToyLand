// src/components/home/Categories.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useContentful } from '../../hooks/useContentful';

const Categories = () => {
  const navigate = useNavigate();
  
  // Obtener categorías desde Contentful
  const { data: categoriesData, loading: loadingCategories } = useContentful('category', false);
  
  // Ordenar categorías por el campo 'order'
  const sortedCategories = [...categoriesData]
    .filter(cat => cat.isActive !== false) // Solo mostrar categorías activas
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  
  // Mapeo de colores para las categorías
  const getColorClasses = (color) => {
    const colorMap = {
      purple: 'hover:text-purple-600 hover:border-purple-200 hover:bg-purple-50',
      pink: 'hover:text-pink-600 hover:border-pink-200 hover:bg-pink-50',
      blue: 'hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50',
      green: 'hover:text-green-600 hover:border-green-200 hover:bg-green-50',
      red: 'hover:text-red-600 hover:border-red-200 hover:bg-red-50',
      yellow: 'hover:text-yellow-600 hover:border-yellow-200 hover:bg-yellow-50',
      orange: 'hover:text-orange-600 hover:border-orange-200 hover:bg-orange-50',
      cyan: 'hover:text-cyan-600 hover:border-cyan-200 hover:bg-cyan-50'
    };
    return colorMap[color] || colorMap.purple;
  };
  
  // Si está cargando, mostrar skeleton
  if (loadingCategories) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
            Explora Nuestras{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Categorías
            </span>
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="bg-white p-6 rounded-2xl shadow-lg">
                  <div className="w-12 h-12 bg-gray-300 rounded-full mx-auto mb-3"></div>
                  <div className="h-4 bg-gray-300 rounded mx-auto w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  
  // Si no hay categorías
  if (sortedCategories.length === 0) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
            Explora Nuestras{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Categorías
            </span>
          </h2>
          <p className="text-center text-gray-600">No hay categorías disponibles en este momento.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-800">
          Explora Nuestras{' '}
          <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Categorías
          </span>
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {sortedCategories.map((category) => (
            <button
              key={category.slug || category.name}
              onClick={() => navigate(`/products/${category.slug}`)}
              className={`bg-white p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 group border-2 border-transparent ${getColorClasses(category.color)}`}
            >
              {/* Emoji Icon */}
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                {category.icon || '📦'}
              </div>
              
              {/* Category Name */}
              <h3 className="font-semibold text-gray-800 transition-colors">
                {category.name}
              </h3>
              
              {/* Optional: Description (si quieres mostrarla) */}
              {category.description && (
                <p className="text-xs text-gray-600 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {category.description}
                </p>
              )}
              
              {/* Optional: Si la categoría tiene imagen */}
              {category.image?.fields?.file?.url && (
                <img 
                  src={`https:${category.image.fields.file.url}`}
                  alt={category.name}
                  className="w-full h-20 object-cover rounded-lg mt-3 opacity-0 group-hover:opacity-100 transition-opacity"
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;