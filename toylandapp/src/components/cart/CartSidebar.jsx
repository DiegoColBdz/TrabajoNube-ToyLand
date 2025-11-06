// src/components/cart/CartSidebar.jsx
import React, { useState } from 'react';
import { X, Plus, Minus, Loader } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import Button from '../common/Button';

const CartSidebar = ({ isOpen, onClose }) => {
  const { cart, updateQuantity, removeFromCart, clearCart, checkout, loading } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  
  // Calcular total - usar qty o quantity según lo que venga del backend
  const total = cart.reduce((sum, item) => {
    const quantity = item.qty || item.quantity || 0;
    const price = item.price || 0;
    return sum + (price * quantity);
  }, 0);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    console.log('Iniciando checkout desde CartSidebar...');
    
    try {
      const result = await checkout();
      console.log('Resultado recibido:', result);
      
      if (result && result.success) {
        alert(`¡Orden creada exitosamente!\nID: ${result.orderId}\nTotal: $${result.total}`);
        onClose();
      } else {
        console.error('Checkout falló:', result);
        alert(`Error en checkout: ${result?.error || 'Error desconocido'}`);
      }
    } catch (error) {
      console.error('Error durante checkout:', error);
      alert('Error al procesar el pago. Por favor intenta de nuevo.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleQuantityChange = (item, delta) => {
    const productId = item.product_id || item.id;
    const currentQty = item.qty || item.quantity || 0;
    const newQty = Math.max(0, currentQty + delta);
    
    if (newQty === 0) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, newQty);
    }
  };

  const handleRemove = (item) => {
    const productId = item.product_id || item.id;
    removeFromCart(productId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800">Carrito de Compras</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4" style={{ maxHeight: 'calc(100vh - 200px)' }}>
          {loading && cart.length === 0 ? (
            <div className="text-center py-12">
              <Loader className="animate-spin mx-auto mb-4" size={32} />
              <p className="text-gray-500">Cargando carrito...</p>
            </div>
          ) : cart.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🛒</div>
              <p className="text-gray-500">Tu carrito está vacío</p>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map(item => {
                const productId = item.product_id || item.id;
                const quantity = item.qty || item.quantity || 0;
                const price = item.price || 0;
                const name = item.name || `Producto ${productId?.substring(0, 8)}`;
                const image = item.image || 'https://via.placeholder.com/64';
                
                return (
                  <div key={productId} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <img
                        src={image}
                        alt={name}
                        className="w-16 h-16 object-cover rounded-lg"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/64';
                        }}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{name}</h3>
                        <p className="text-green-600 font-bold">
                          ${price.toFixed ? price.toFixed(2) : price}
                        </p>
                        {item.stock !== undefined && item.stock < 10 && (
                          <p className="text-xs text-orange-600">
                            ¡Quedan solo {item.stock} unidades!
                          </p>
                        )}
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityChange(item, -1)}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-50"
                          disabled={loading}
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-8 text-center font-semibold">
                          {quantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(item, 1)}
                          className="p-1 hover:bg-gray-200 rounded disabled:opacity-50"
                          disabled={loading || (item.stock && quantity >= item.stock)}
                        >
                          <Plus size={16} />
                        </button>
                        <button
                          onClick={() => handleRemove(item)}
                          className="p-1 hover:bg-red-100 text-red-600 rounded ml-2"
                          disabled={loading}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              
              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-lg font-bold text-gray-800">Total:</span>
                  <span className="text-2xl font-bold text-green-600">
                    ${total.toFixed(2)}
                  </span>
                </div>
                
                <div className="space-y-2">
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleCheckout}
                    disabled={isCheckingOut || loading || cart.length === 0}
                  >
                    {isCheckingOut ? (
                      <>
                        <Loader className="animate-spin mr-2" size={20} />
                        Procesando...
                      </>
                    ) : (
                      'Proceder al Pago'
                    )}
                  </Button>
                  
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={clearCart}
                    disabled={loading || cart.length === 0}
                  >
                    Vaciar Carrito
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartSidebar;