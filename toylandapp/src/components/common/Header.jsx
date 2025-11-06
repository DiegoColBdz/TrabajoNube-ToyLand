// src/components/common/Header.jsx
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Home, Package, Info, Phone, TrendingUp } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useContentful } from '../../hooks/useContentful';
import NotificationBell from './NotificationBell'; // ← NUEVO

const Header = ({ toggleCart }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { cart } = useCart();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
 
  // Obtener configuración del header desde Contentful
  const { data: headerData, loading: loadingHeader } = useContentful('siteHeader', false);
  const headerConfig = headerData[0] || {};
  
  // Valores del header (con fallbacks)
  const siteName = headerConfig.siteName || 'ToyLand';
  const logoEmoji = headerConfig.logoEmoji || '🧸';
  const showCart = headerConfig.showCart !== false; // true por defecto
  const announcement = headerConfig.announcement || '';
  
  // Construir navegación basada en la configuración
  const navigation = [];
  
  // Home
  if (headerConfig.showHome !== false) {
    navigation.push({
      id: 'home',
      path: '/',
      name: headerConfig.homeText || 'Inicio',
      icon: Home
    });
  }
  
  // Products
  if (headerConfig.showProducts !== false) {
    navigation.push({
      id: 'products',
      path: '/products',
      name: headerConfig.productsText || 'Productos',
      icon: Package
    });
  }
  
  // About
  if (headerConfig.showAbout !== false) {
    navigation.push({
      id: 'about',
      path: '/about',
      name: headerConfig.aboutText || 'Nosotros',
      icon: Info
    });
  }
  
  // Contact
  if (headerConfig.showContact !== false) {
    navigation.push({
      id: 'contact',
      path: '/contact',
      name: headerConfig.contactText || 'Contacto',
      icon: Phone
    });
  }
  
  // Analytics
  if (headerConfig.showAnalytics !== false) {
    navigation.push({
      id: 'analytics',
      path: '/analytics',
      name: 'Analytics',
      icon: TrendingUp
    });
  }

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  // Si está cargando, mostrar el header con valores por defecto
  if (loadingHeader) {
    return (
      <header className="bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 text-white shadow-2xl sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">🧸</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                ToyLand
              </span>
            </div>
            <div className="animate-pulse">
              <div className="h-8 w-64 bg-white/20 rounded"></div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      {/* Announcement Bar */}
      {announcement && (
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-black text-center py-2 px-4 text-sm font-semibold">
          <p className="animate-pulse">{announcement}</p>
        </div>
      )}
      
      <header className="bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 text-white shadow-2xl sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center space-x-2 hover:scale-105 transition-transform"
            >
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
                <span className="text-2xl">{logoEmoji}</span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                {siteName}
              </span>
            </Link>

            {/* Navigation Desktop */}
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-all ${
                      isActive(item.path)
                        ? 'bg-white/20 text-yellow-300'
                        : 'hover:bg-white/10'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Cart, Notifications & Menu */}
            <div className="flex items-center space-x-4">
              
              {/* ✅ NUEVO: Campanita de notificaciones */}
              <NotificationBell />
              
              {/* Carrito */}
              {showCart && (
                <button
                  onClick={toggleCart}
                  className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ShoppingCart size={24} />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 bg-yellow-400 text-purple-800 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center animate-pulse">
                      {totalItems}
                    </span>
                  )}
                </button>
              )}

              {/* Menú móvil */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="md:hidden py-4 border-t border-white/20">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={`flex items-center space-x-2 w-full px-4 py-3 text-left hover:bg-white/10 transition-colors ${
                      isActive(item.path) ? 'text-yellow-300' : ''
                    }`}
                  >
                    <Icon size={18} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </header>
    </>
  );
};

export default Header;