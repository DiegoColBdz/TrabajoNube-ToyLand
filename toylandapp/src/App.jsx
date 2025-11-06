// src/App.jsx
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';

import Layout from './components/layout/Layout';
import ParticleText from './components/common/SplashScreen';
import HomePage from './pages/Home';
import ProductsPage from './pages/Products';
import AboutPage from './pages/About';
import ContactPage from './pages/Contact';
import AnalyticsPage from './pages/Analytics';


import { initializeGA } from './utils/analytics';

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Inicializar GA cuando la app se carga
    initializeGA();
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return (
      <ParticleText
        text="ToyLand"
        fontSize={140}
        particleCount={2500}
        onComplete={handleSplashComplete}
      />
    );
  }

  return (
    <CartProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="products/:category" element={<ProductsPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </CartProvider>
  );
}

export default App;
