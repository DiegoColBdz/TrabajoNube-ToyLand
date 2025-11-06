// src/components/layout/Layout.jsx
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../common/Header';
import Footer from '../common/Footer';
import CartSidebar from '../cart/CartSidebar';
import ChatWidget from '../common/ChatWidget';  // ✅ NUEVO

const Layout = () => {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header toggleCart={() => setIsCartOpen(!isCartOpen)} />
      
      <main className="min-h-screen">
        <Outlet />
      </main>
      
      <Footer />
      
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      {/* ✅ NUEVO: Chat Widget flotante */}
      <ChatWidget />
    </div>
  );
};

export default Layout;