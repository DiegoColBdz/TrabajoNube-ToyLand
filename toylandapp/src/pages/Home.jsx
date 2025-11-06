import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Hero from '../components/home/Hero';
import Categories from '../components/home/Categories';
import FeaturedProducts from '../components/home/FeaturedProducts';
import Recommendations from '../components/home/Recommendations';  // ✅
import Features from '../components/home/Features';
import { useCart } from '../context/CartContext';
import { trackPageView } from '../utils/analytics';

const HomePage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    trackPageView('Inicio');
    
    // Obtener userId del localStorage
    const devUserId = localStorage.getItem('dev_user_id');
    setUserId(devUserId);
  }, []);

  const handleCategoryClick = (categoryId) => {
    navigate(`/products/${categoryId}`);
  };

  return (
    <div>
      <Hero />
      <Categories onCategoryClick={handleCategoryClick} />
      <FeaturedProducts addToCart={addToCart} />
      
      {/* ✨ NUEVO: Sistema de Recomendaciones */}
      {userId && <Recommendations userId={userId} limit={6} />}
      
      <Features />
    </div>
  );
};

export default HomePage;