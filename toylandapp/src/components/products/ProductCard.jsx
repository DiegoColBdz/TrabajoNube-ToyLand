// src/components/products/ProductCard.jsx
import React, { useState } from 'react';
import { Star, Heart, Plus, ShoppingCart, AlertCircle } from 'lucide-react';
import Button from '../common/Button';

const ProductCard = ({ product, addToCart }) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    
    // CAMBIO: Verificar que el producto tenga un _id de MongoDB
    if (!product._id) {
      console.error('Producto sin _id de MongoDB:', product);
      alert('Este producto no está disponible para compra en este momento');
      return;
    }
    
    setIsAdding(true);
    
    // CAMBIO: Crear objeto con la estructura correcta para el carrito
    const cartProduct = {
      id: product._id,           // ID de MongoDB para el carrito
      product_id: product._id,   // Lambda espera product_id
      contentful_id: product.contentfulId || product.id,
      name: product.name,
      price: product.price,
      image: product?.image?.fields?.file?.url 
        ? `https:${product.image.fields.file.url}`
        : '/placeholder-image.jpg',
      stock: product.stock || 0
    };
    
    console.log('Agregando al carrito:', cartProduct);
    
    try {
      await addToCart(cartProduct);
      // Mostrar feedback visual de éxito
      setTimeout(() => setIsAdding(false), 1000);
    } catch (error) {
      console.error('Error al agregar al carrito:', error);
      setIsAdding(false);
    }
  };

  // CAMBIO: Determinar disponibilidad basada en stock real
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden group">
      <div className="relative overflow-hidden">
        <img
          src={product?.image?.fields?.file?.url 
            ? `https:${product.image.fields.file.url}`
            : '/placeholder-image.jpg'}
          alt={product?.image?.fields?.title || product.name}
          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
        />
        
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsLiked(!isLiked);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full transition-all ${
            isLiked
              ? 'bg-red-500 text-white'
              : 'bg-white/80 text-gray-600 hover:bg-red-100'
          }`}
        >
          <Heart size={16} className={isLiked ? 'fill-current' : ''} />
        </button>
        
        {product.featured && (
          <div className="absolute top-3 left-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold">
            ⭐ Destacado
          </div>
        )}
        
        {/* NUEVO: Indicador de stock bajo */}
        {isLowStock && !isOutOfStock && (
          <div className="absolute bottom-2 left-2 bg-orange-500 text-white px-2 py-1 rounded text-xs font-bold animate-pulse">
            ¡Últimas {product.stock} unidades!
          </div>
        )}
        
        {/* NUEVO: Overlay para productos sin stock */}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold">
              Agotado
            </span>
          </div>
        )}
      </div>
     
      <div className="p-4">
        <h3 className="font-bold text-gray-800 mb-2 group-hover:text-purple-600 transition-colors">
          {product.name}
        </h3>
       
        <div className="flex items-center mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={14}
              className={`${
                i < (product.rating || 0)
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              }`}
            />
          ))}
          <span className="text-sm text-gray-600 ml-1">({product.rating || 0})</span>
        </div>
       
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.description}
        </p>
        
        {/* NUEVO: Mostrar stock si es bajo */}
        {product.stock > 0 && product.stock <= 10 && (
          <div className="flex items-center text-xs text-orange-600 mb-2">
            <AlertCircle size={12} className="mr-1" />
            Solo {product.stock} disponibles
          </div>
        )}
       
        <div className="flex items-center justify-between">
          <div>
            <span className="text-2xl font-bold text-green-600">
              ${typeof product.price === 'number' ? product.price.toFixed(2) : '0.00'}
            </span>
            {/* NUEVO: Mostrar precio anterior si existe */}
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-sm text-gray-400 line-through ml-2">
                ${product.originalPrice.toFixed(2)}
              </span>
            )}
          </div>
          
          <Button
            onClick={handleAddToCart}
            size="sm"
            className={`hover:scale-105 transition-all ${
              isAdding ? 'bg-green-500 hover:bg-green-600' : ''
            }`}
            disabled={isOutOfStock || !product._id || isAdding}
          >
            {isAdding ? (
              <>
                <ShoppingCart size={16} className="animate-bounce" />
                ¡Agregado!
              </>
            ) : isOutOfStock ? (
              'Agotado'
            ) : !product._id ? (
              'No disponible'
            ) : (
              <>
                <Plus size={16} />
                Agregar
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;