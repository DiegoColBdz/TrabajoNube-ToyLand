// src/components/home/Hero.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Info } from 'lucide-react';
import Button from '../common/Button';
import { useContentful } from '../../hooks/useContentful';

const Hero = () => {
  const navigate = useNavigate();
  
  // Obtener configuración del hero desde Contentful
  const { data: heroData, loading: loadingHero } = useContentful('heroSection', false);
  const heroConfig = heroData[0] || {};
  
  // Valores del hero con fallbacks
  const title = heroConfig.title || '¡Bienvenidos a ToyLand!';
  const subtitle = heroConfig.subtitle || 'Donde la diversión nunca termina. Descubre los mejores juguetes para todas las edades.';
  const primaryButtonText = heroConfig.primaryButtonText || 'Ver Productos';
  const primaryButtonLink = heroConfig.primaryButtonLink || '/products';
  const showPrimaryButton = heroConfig.showPrimaryButton !== false;
  const secondaryButtonText = heroConfig.secondaryButtonText || 'Conocer Más';
  const secondaryButtonLink = heroConfig.secondaryButtonLink || '/about';
  const showSecondaryButton = heroConfig.showSecondaryButton !== false;
  const showFloatingEmojis = heroConfig.showFloatingEmojis !== false;
  const floatingEmojis = heroConfig.floatingEmojis ? heroConfig.floatingEmojis.split(',') : ['🎮', '🧸', '🚗', '🎲'];
  const gradientColors = heroConfig.gradientColors || 'purple,pink,orange';
  
  // Procesar imagen de fondo
  const backgroundImage = heroConfig.backgroundImage?.fields?.file?.url 
    ? `https:${heroConfig.backgroundImage.fields.file.url}`
    : null;
  
  // Construir clases de gradiente basadas en los colores
  const getGradientClass = () => {
    const colors = gradientColors.split(',').map(c => c.trim());
    if (colors.length === 3) {
      const colorMap = {
        'purple,pink,orange': 'from-purple-600 via-pink-500 to-orange-400',
        'blue,green,teal': 'from-blue-600 via-green-500 to-teal-400',
        'red,orange,yellow': 'from-red-600 via-orange-500 to-yellow-400',
        'black,purple,black': 'from-gray-900 via-purple-600 to-gray-900',
        'red,green,red': 'from-red-600 via-green-600 to-red-600',
        'blue,cyan,yellow': 'from-blue-500 via-cyan-400 to-yellow-400'
      };
      return colorMap[gradientColors] || 'from-purple-600 via-pink-500 to-orange-400';
    }
    return 'from-purple-600 via-pink-500 to-orange-400';
  };
  
  // Si está cargando, mostrar animación de carga
  if (loadingHero) {
    return (
      <section className="relative bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 text-white py-20 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="animate-pulse">
              <div className="h-16 bg-white/20 rounded-lg mb-6 mx-auto max-w-2xl"></div>
              <div className="h-8 bg-white/20 rounded-lg mb-8 mx-auto max-w-xl"></div>
              <div className="flex gap-4 justify-center">
                <div className="h-12 w-32 bg-white/20 rounded-lg"></div>
                <div className="h-12 w-32 bg-white/20 rounded-lg"></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
  
  // Verificar si el hero está activo
  if (heroConfig.isActive === false) {
    return null;
  }

  return (
    <section 
      className={`relative bg-gradient-to-br ${getGradientClass()} text-white py-20 overflow-hidden`}
      style={backgroundImage ? {
        backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      } : {}}
    >
      <div className="absolute inset-0 bg-black/10"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-bounce">
            {title.includes('ToyLand') ? (
              <>
                {title.split('ToyLand')[0]}
                <span className="bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">
                  ToyLand
                </span>
                {title.split('ToyLand')[1]}
              </>
            ) : (
              title
            )}
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            {subtitle}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {showPrimaryButton && (
              <Button 
                size="lg" 
                className="bg-white text-purple-600 hover:bg-gray-100"
                onClick={() => navigate(primaryButtonLink)}
              >
                <Package size={20} />
                {primaryButtonText}
              </Button>
            )}
            
            {showSecondaryButton && (
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white text-white hover:bg-white/10"
                onClick={() => navigate(secondaryButtonLink)}
              >
                <Info size={20} />
                {secondaryButtonText}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Floating toys animation */}
      {showFloatingEmojis && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {floatingEmojis.slice(0, 4).map((emoji, index) => {
            const positions = [
              { top: '20%', left: '10%', animation: 'animate-pulse' },
              { top: '40%', right: '20%', animation: 'animate-bounce' },
              { bottom: '20%', left: '20%', animation: 'animate-pulse' },
              { bottom: '40%', right: '10%', animation: 'animate-bounce' }
            ];
            const pos = positions[index] || positions[0];
            
            return (
              <div
                key={index}
                className={`absolute text-4xl md:text-5xl ${pos.animation}`}
                style={{
                  top: pos.top,
                  bottom: pos.bottom,
                  left: pos.left,
                  right: pos.right
                }}
              >
                {emoji.trim()}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Hero;
