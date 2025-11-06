// src/hooks/useProducts.js
import { useState, useEffect } from 'react';
import { useContentful } from './useContentful';

// URL de tu API Gateway
const API_URL = import.meta.env.VITE_API_URL || 'https://w8hf1wr97k.execute-api.us-east-2.amazonaws.com';

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Obtener productos de Contentful (contenido: nombre, imagen, descripción)
  const { data: contentfulProducts, loading: contentfulLoading } = useContentful('product');
  
  useEffect(() => {
    const fetchAndMergeProducts = async () => {
      // Esperar a que Contentful termine de cargar
      if (contentfulLoading) return;
      
      try {
        console.log('📦 Productos de Contentful:', contentfulProducts);
        
        // Obtener datos transaccionales de Lambda (precio, stock, _id)
        const response = await fetch(`${API_URL}/products-lite`);
        
        if (!response.ok) {
          throw new Error('Error al obtener productos de Lambda');
        }
        
        const lambdaData = await response.json();
        console.log('💾 Datos de MongoDB/Lambda:', lambdaData);
        
        // Crear un mapa de productos de Lambda indexado por contentful_id
        const lambdaMap = {};
        if (lambdaData.items && Array.isArray(lambdaData.items)) {
          lambdaData.items.forEach(item => {
            if (item.contentful_id) {
              lambdaMap[item.contentful_id] = item;
            }
          });
        }
        
        console.log('🗺️ Mapa de MongoDB:', lambdaMap);
        
        // Combinar datos de Contentful con datos de Lambda
        const mergedProducts = contentfulProducts.map(contentfulProduct => {
          // El ID de Contentful (del sys o del id que viene del hook)
          const contentfulId = contentfulProduct.id || contentfulProduct.sys?.id;
          
          // Buscar el producto correspondiente en MongoDB
          const mongoProduct = lambdaMap[contentfulId];
          
          console.log(`🔄 Combinando producto ${contentfulId}:`, {
            contentful: contentfulProduct.name,
            mongo: mongoProduct
          });
          
          // Si no hay datos en MongoDB, usar valores por defecto
          if (!mongoProduct) {
            console.warn(`⚠️ Producto ${contentfulId} (${contentfulProduct.name}) no encontrado en MongoDB`);
          }
          
          // Combinar los datos
          const merged = {
            // Datos de MongoDB (transaccionales)
            _id: mongoProduct?._id || null, // Este es el ID que necesita el carrito
            mongoId: mongoProduct?._id || null, // Alias para claridad
            price: mongoProduct?.price || contentfulProduct.price || 0,
            stock: mongoProduct?.stock || 0,
            active: mongoProduct?.active !== false,
            
            // Datos de Contentful (contenido)
            id: contentfulId, // ID de Contentful
            contentfulId: contentfulId, // Para claridad
            name: contentfulProduct.name || 'Producto sin nombre',
            description: contentfulProduct.description || '',
            image: contentfulProduct.image,
            category: contentfulProduct.category,
            featured: contentfulProduct.featured || false,
            rating: contentfulProduct.rating || 0,
            ageRange: contentfulProduct.ageRange || ''
          };
          
          return merged;
        }).filter(product => {
          // Solo mostrar productos activos y que tengan un _id de MongoDB
          return product.active && product._id;
        });
        
        console.log('✅ Productos combinados finales:', mergedProducts);
        setProducts(mergedProducts);
        setError(null);
        
      } catch (err) {
        console.error('❌ Error combinando productos:', err);
        setError(err.message);
        
        // Si falla Lambda, al menos mostrar productos de Contentful
        // (pero sin poder agregar al carrito)
        const fallbackProducts = contentfulProducts.map(p => ({
          ...p,
          _id: null,
          mongoId: null,
          price: p.price || 0,
          stock: 0,
          active: true,
          warning: 'Sin conexión con el servidor'
        }));
        
        setProducts(fallbackProducts);
      } finally {
        setLoading(false);
      }
    };
    
    // Ejecutar cuando Contentful termine de cargar
    if (!contentfulLoading && contentfulProducts.length >= 0) {
      fetchAndMergeProducts();
    }
  }, [contentfulProducts, contentfulLoading]);
  
  // Función helper para obtener un producto por su ID
  const getProductById = (id) => {
    // Buscar por _id de MongoDB o por contentfulId
    return products.find(p => p._id === id || p.id === id || p.contentfulId === id);
  };
  
  // Función para refrescar los datos
  const refreshProducts = async () => {
    setLoading(true);
    // Forzar recarga
    window.location.reload();
  };
  
  return { 
    products, 
    loading: loading || contentfulLoading,
    error,
    getProductById,
    refreshProducts
  };
}