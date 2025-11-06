// src/components/home/Recommendations.jsx

import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, Heart } from 'lucide-react';
import ProductCard from '../products/ProductCard';
import { useCart } from '../../context/CartContext';
import { useProducts } from '../../hooks/useProducts';

const API_URL = import.meta.env.VITE_API_URL || 'https://w8hf1wr97k.execute-api.us-east-2.amazonaws.com';

const Recommendations = ({ userId, limit = 6 }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  
  const { addToCart } = useCart();
  const { products: allProducts, loading: productsLoading } = useProducts();

  useEffect(() => {
    if (userId && !productsLoading) {
      fetchRecommendations();
    }
  }, [userId, productsLoading]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      
      // Obtener recomendaciones del backend
      const response = await fetch(`${API_URL}/recommendations?user_id=${userId}&limit=${limit}`);
      
      if (!response.ok) {
        throw new Error('Error obteniendo recomendaciones');
      }
      
      const data = await response.json();
      console.log('📊 Recomendaciones recibidas:', data);
      
      // Combinar datos de recomendaciones con datos completos de productos
      const enrichedRecommendations = data.recommendations.map(rec => {
        // Buscar el producto completo por contentful_id
        const fullProduct = allProducts.find(p => 
          p.contentfulId === rec.contentful_id || p._id === rec.product_id
        );
        
        return {
          ...rec,
          productData: fullProduct
        };
      }).filter(rec => rec.productData); // Solo mantener los que tienen datos completos
      
      setRecommendations(enrichedRecommendations);
      setModelInfo(data);
      setError(null);
      
    } catch (err) {
      console.error('Error fetching recommendations:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Skeleton loading
  if (loading || productsLoading) {
    return (
      <section className="py-16 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <div className="h-10 w-64 bg-gray-300 rounded-lg mx-auto mb-4 animate-pulse"></div>
            <div className="h-6 w-96 bg-gray-300 rounded-lg mx-auto animate-pulse"></div>
          </div>
          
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

  // Error state
  if (error) {
    return (
      <section className="py-16 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No pudimos cargar las recomendaciones
            </h3>
            <p className="text-gray-500">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  // No recommendations
  if (!recommendations || recommendations.length === 0) {
    return (
      <section className="py-16 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="text-6xl mb-4">🎁</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              ¡Comienza a explorar!
            </h3>
            <p className="text-gray-500">
              Realiza tu primera compra para recibir recomendaciones personalizadas
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Main render
  return (
    <section className="py-16 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Sparkles className="text-purple-600 mr-2 animate-pulse" size={32} />
            <h2 className="text-4xl font-bold text-gray-800">
              Recomendado{' '}
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Para Ti
              </span>
            </h2>
          </div>
          
          <p className="text-lg text-gray-600 mb-4">
            Selección personalizada basada en tus preferencias
          </p>
          
          {/* Model Info Badge */}
          {modelInfo && (
            <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-full shadow-md">
              <TrendingUp className="text-purple-600" size={16} />
              <span className="text-sm text-gray-700">
                Modelo Híbrido • {(modelInfo.weights.popularity * 100)}% Popularidad + {(modelInfo.weights.user_affinity * 100)}% Tu Historial
              </span>
            </div>
          )}
        </div>

        {/* Recommendations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recommendations.map((rec, index) => (
            <div key={rec.product_id} className="relative">
              {/* Recommendation Badge */}
              <div className="absolute -top-3 left-4 z-10 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center space-x-1">
                <Heart size={12} className="fill-current" />
                <span>Match: {Math.round(rec.score * 100)}%</span>
              </div>
              
              {/* Reason Badge */}
              <div className="absolute -top-3 right-4 z-10 bg-white px-3 py-1 rounded-full text-xs font-semibold text-gray-700 shadow-lg border border-purple-200">
                {rec.reason}
              </div>
              
              {/* Product Card */}
              <div className="mt-6">
                <ProductCard 
                  product={rec.productData} 
                  addToCart={addToCart}
                />
              </div>
              
              {/* Score Breakdown (opcional - para debug) */}
              {import.meta.env.DEV && (
                <div className="mt-2 p-2 bg-gray-100 rounded text-xs text-gray-600">
                  <div>Pop: {rec.model_weights.popularity.toFixed(3)}</div>
                  <div>Affinity: {rec.model_weights.user_affinity.toFixed(3)}</div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA to see more */}
        {recommendations.length >= limit && (
          <div className="text-center mt-12">
            <button
              onClick={fetchRecommendations}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
            >
              <Sparkles size={20} />
              <span>Ver Más Recomendaciones</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Recommendations;