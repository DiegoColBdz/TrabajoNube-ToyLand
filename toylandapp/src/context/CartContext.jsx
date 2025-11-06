// src/context/CartContext.jsx
import React, { createContext, useContext, useReducer, useEffect, useState } from 'react';

const CartContext = createContext();

// URL de tu API Gateway
const API_URL = import.meta.env.VITE_API_URL || 'https://w8hf1wr97k.execute-api.us-east-2.amazonaws.com';

// Reducer local para manejar el estado optimista
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      // Reemplazar todo el carrito con datos del servidor
      return action.payload;
    
    case 'ADD_ITEM_OPTIMISTIC':
      // Actualización optimista al agregar
      const existingItem = state.find(item => 
        item.product_id === action.payload.product_id || item.id === action.payload.id
      );
      if (existingItem) {
        return state.map(item =>
          (item.product_id === action.payload.product_id || item.id === action.payload.id)
            ? { ...item, qty: (item.qty || item.quantity || 0) + 1 }
            : item
        );
      }
      return [...state, { ...action.payload, qty: 1 }];
    
    case 'UPDATE_QUANTITY_OPTIMISTIC':
      // Actualización optimista de cantidad
      return state.map(item =>
        (item.product_id === action.payload.product_id || item.id === action.payload.id)
          ? { ...item, qty: action.payload.qty }
          : item
      ).filter(item => (item.qty || 0) > 0);
    
    case 'REMOVE_ITEM_OPTIMISTIC':
      // Eliminación optimista
      return state.filter(item => 
        item.product_id !== action.payload && item.id !== action.payload
      );
    
    case 'CLEAR_CART':
      return [];
    
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState(null);

  // Obtener o crear userId para desarrollo
  useEffect(() => {
    // Para desarrollo, usar un ID persistente en localStorage
    let devUserId = localStorage.getItem('dev_user_id');
    if (!devUserId) {
      devUserId = 'user-' + Math.random().toString(36).substring(7);
      localStorage.setItem('dev_user_id', devUserId);
    }
    setUserId(devUserId);
    console.log('Usuario del carrito:', devUserId);
  }, []);

  // Cargar carrito inicial desde Lambda cuando tengamos userId
  useEffect(() => {
    if (userId) {
      fetchCart();
    }
  }, [userId]);

  // Headers para las peticiones
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    'X-User-Id': userId,
    // TODO: En producción agregar Authorization con token de Cognito
  });

  // Obtener carrito desde Lambda
  const fetchCart = async () => {
    if (!userId) return;
    
    try {
      setLoading(true);
      console.log('Obteniendo carrito desde Lambda...');
      
      const response = await fetch(`${API_URL}/cart`, {
        method: 'GET',
        headers: getHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Carrito obtenido:', data);
        
        // Los items vienen con qty y product_id desde Lambda
        const cartItems = (data.items || []).map(item => ({
          ...item,
          id: item.product_id, // Para compatibilidad con el frontend
          quantity: item.qty    // Para compatibilidad con componentes antiguos
        }));
        
        dispatch({ type: 'SET_CART', payload: cartItems });
      } else {
        console.error('Error al obtener carrito:', response.status);
      }
    } catch (error) {
      console.error('Error al conectar con Lambda:', error);
      setError('No se pudo cargar el carrito');
    } finally {
      setLoading(false);
    }
  };

  // Agregar al carrito - ✅ CORREGIDO
  const addToCart = async (product) => {
    if (!userId) {
      console.error('No hay userId');
      return;
    }

    // Actualización optimista
    dispatch({ type: 'ADD_ITEM_OPTIMISTIC', payload: product });
    
    try {
      console.log('Enviando a Lambda:', {
        product_id: product.product_id || product.id,
        qty_delta: 1
      });
      
      const response = await fetch(`${API_URL}/cart/items`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          product_id: product.product_id || product.id,
          qty_delta: 1
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Respuesta de Lambda:', data);
        
        // ✅ CORRECCIÓN: Mantener info de CADA producto del carrito
        const currentCart = cart;
        const cartItems = (data.items || []).map(item => {
          // Buscar info del producto en el carrito actual
          const original = currentCart.find(c => 
            c.product_id === item.product_id || c.id === item.product_id
          );
          
          // Si es el producto recién agregado, usar sus datos
          const isNewProduct = item.product_id === (product.product_id || product.id);
          
          return {
            ...item,
            id: item.product_id,
            quantity: item.qty,
            // Usar datos correctos según si es nuevo o ya existía
            name: isNewProduct ? product.name : (original?.name || product.name),
            price: isNewProduct ? product.price : (original?.price || product.price),
            image: isNewProduct ? product.image : (original?.image || product.image)
          };
        });
        
        dispatch({ type: 'SET_CART', payload: cartItems });
        console.log('Producto agregado exitosamente');
      } else {
        // Si falla, revertir
        const errorData = await response.json();
        console.error('Error del servidor:', errorData);
        await fetchCart(); // Recargar carrito real
        alert(errorData.error || 'Error al agregar al carrito');
      }
    } catch (error) {
      console.error('Error al agregar al carrito:', error);
      await fetchCart(); // Revertir en caso de error
      setError('Error al agregar al carrito');
    }
  };

  // Actualizar cantidad
  const updateQuantity = async (productId, quantity) => {
    if (!userId || quantity < 0) return;
    
    // Si la cantidad es 0, eliminar
    if (quantity === 0) {
      return removeFromCart(productId);
    }
    
    // Actualización optimista
    dispatch({ 
      type: 'UPDATE_QUANTITY_OPTIMISTIC', 
      payload: { product_id: productId, qty: quantity } 
    });
    
    try {
      const response = await fetch(`${API_URL}/cart/items/${productId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({ qty: quantity })
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Mantener info adicional del producto
        const currentCart = cart;
        const cartItems = (data.items || []).map(item => {
          const original = currentCart.find(c => c.product_id === item.product_id || c.id === item.product_id);
          return {
            ...item,
            id: item.product_id,
            quantity: item.qty,
            name: original?.name,
            price: original?.price,
            image: original?.image
          };
        });
        
        dispatch({ type: 'SET_CART', payload: cartItems });
      } else {
        await fetchCart(); // Revertir si hay error
      }
    } catch (error) {
      console.error('Error al actualizar cantidad:', error);
      await fetchCart();
    }
  };

  // Eliminar del carrito
  const removeFromCart = async (productId) => {
    if (!userId) return;
    
    // Actualización optimista
    dispatch({ type: 'REMOVE_ITEM_OPTIMISTIC', payload: productId });
    
    try {
      const response = await fetch(`${API_URL}/cart/items/${productId}`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Mantener info adicional
        const currentCart = cart;
        const cartItems = (data.items || []).map(item => {
          const original = currentCart.find(c => c.product_id === item.product_id || c.id === item.product_id);
          return {
            ...item,
            id: item.product_id,
            quantity: item.qty,
            name: original?.name,
            price: original?.price,
            image: original?.image
          };
        });
        
        dispatch({ type: 'SET_CART', payload: cartItems });
      } else {
        await fetchCart(); // Revertir si hay error
      }
    } catch (error) {
      console.error('Error al eliminar del carrito:', error);
      await fetchCart();
    }
  };

  // Limpiar carrito
  const clearCart = async () => {
    if (!userId) return;
    
    // Actualización optimista
    dispatch({ type: 'CLEAR_CART' });
    
    try {
      const response = await fetch(`${API_URL}/cart`, {
        method: 'DELETE',
        headers: getHeaders()
      });
      
      if (!response.ok) {
        await fetchCart(); // Revertir si hay error
      }
    } catch (error) {
      console.error('Error al limpiar carrito:', error);
      await fetchCart();
    }
  };

  // Hacer checkout
  const checkout = async () => {
    if (!userId) return { success: false, error: 'No hay usuario' };
    
    setLoading(true);
    try {
      console.log('Iniciando checkout...');
      
      const response = await fetch(`${API_URL}/checkout`, {
        method: 'POST',
        headers: getHeaders()
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Checkout exitoso:', data);
        
        // Limpiar carrito local
        dispatch({ type: 'CLEAR_CART' });
        
        return { 
          success: true, 
          orderId: data.order_id, 
          total: data.total 
        };
      } else {
        const errorData = await response.json();
        console.error('Error en checkout:', errorData);
        return { 
          success: false, 
          error: errorData.error || 'Error en checkout' 
        };
      }
    } catch (error) {
      console.error('Error durante checkout:', error);
      return { 
        success: false, 
        error: 'Error de conexión' 
      };
    } finally {
      setLoading(false);
    }
  };

  const value = {
    cart,
    loading,
    error,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    checkout,
    refreshCart: fetchCart
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de CartProvider');
  }
  return context;
};