// src/components/home/Features.jsx
import React from 'react';
import { 
  Truck, 
  Shield, 
  RefreshCw, 
  Award, 
  Gift, 
  CreditCard, 
  Headphones, 
  Package,
  Zap,
  Star,
  Clock,
  Heart
} from 'lucide-react';
import { useContentful } from '../../hooks/useContentful';

const Features = () => {
  // Obtener features desde Contentful
  const { data: featuresData = [], loading: loadingFeatures } = useContentful('feature', false);
  
  // Filtrar features activos y ordenarlos
  const activeFeatures = [...featuresData]
    .filter(feature => feature.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  
  // Mapeo de nombres de íconos a componentes
  const iconMap = {
    'Truck': Truck,
    'Shield': Shield,
    'RefreshCw': RefreshCw,
    'Award': Award,
    'Gift': Gift,
    'CreditCard': CreditCard,
    'Headphones': Headphones,
    'Package': Package,
    'Zap': Zap,
    'Star': Star,
    'Clock': Clock,
    'Heart': Heart
  };
  
  // Mapeo de colores para gradientes
  const getGradientColors = (color) => {
    const gradients = {
      purple: 'from-purple-500 to-pink-500',
      blue: 'from-blue-500 to-cyan-500',
      green: 'from-green-500 to-teal-500',
      red: 'from-red-500 to-pink-500',
      orange: 'from-orange-500 to-red-500',
      pink: 'from-pink-500 to-purple-500',
      yellow: 'from-yellow-500 to-orange-500',
      teal: 'from-teal-500 to-blue-500',
      indigo: 'from-indigo-500 to-purple-500'
    };
    return gradients[color] || gradients.purple;
  };
  
  // Si está cargando, mostrar skeleton
  if (loadingFeatures) {
    return (
      <section className="py-16 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="text-center animate-pulse">
                <div className="bg-gray-300 w-16 h-16 rounded-full mx-auto mb-4"></div>
                <div className="h-4 bg-gray-300 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-3 bg-gray-300 rounded w-1/2 mx-auto"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }
  
  // Si no hay features activos
  if (activeFeatures.length === 0) {
    return null; // No mostrar la sección si no hay features
  }
  
  // Determinar el número de columnas basado en la cantidad de features
  const getGridCols = () => {
    const count = activeFeatures.length;
    if (count <= 2) return 'md:grid-cols-2';
    if (count === 3) return 'md:grid-cols-3';
    if (count === 4) return 'lg:grid-cols-4';
    if (count === 5) return 'md:grid-cols-3 lg:grid-cols-5';
    return 'md:grid-cols-3 lg:grid-cols-4'; // Para 6 o más
  };

  return (
    <section className="py-16 bg-gradient-to-r from-blue-50 to-purple-50">
      <div className="container mx-auto px-4">
        {/* Título opcional - puedes agregarlo desde Contentful si quieres */}
        {activeFeatures.length > 0 && (
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            ¿Por qué elegir{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              ToyLand?
            </span>
          </h2>
        )}
        
        <div className={`grid grid-cols-1 ${getGridCols()} gap-8`}>
          {activeFeatures.map((feature, index) => {
            // Obtener el componente del ícono
            const IconComponent = iconMap[feature.icon] || Package;
            const gradientColors = getGradientColors(feature.color || 'purple');
            
            return (
              <div 
                key={feature.title || index} 
                className="text-center group hover:scale-105 transition-transform duration-300"
              >
                <div className={`bg-gradient-to-r ${gradientColors} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                  <IconComponent className="text-white" size={28} />
                </div>
                
                <h3 className="font-bold text-gray-800 mb-2 text-lg group-hover:text-purple-600 transition-colors">
                  {feature.title}
                </h3>
                
                <p className="text-gray-600 text-sm">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
        
        {/* Línea decorativa opcional */}
        <div className="mt-12 flex justify-center space-x-2">
          {activeFeatures.map((_, index) => (
            <div 
              key={index}
              className="w-2 h-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;