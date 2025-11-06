// src/pages/About.jsx
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useContentful } from '../hooks/useContentful';
import Button from '../components/common/Button';
import { trackPageView } from '../utils/analytics';

const AboutPage = () => {
  const navigate = useNavigate();
  
  // Obtener contenido desde Contentful
  const { data: aboutData, loading: loadingAbout } = useContentful('aboutPage', false);
  const aboutContent = aboutData[0] || {};

  // Trackear cuando se carga la página de Nosotros
  useEffect(() => {
    trackPageView('Nosotros');
  }, []);

  // Valores con fallbacks
  const pageTitle = aboutContent.pageTitle || 'Sobre ToyLand';
  const heroEmoji = aboutContent.heroEmoji || '🧸';
  const missionTitle = aboutContent.missionTitle || 'Nuestra Misión';
  const missionText = aboutContent.missionText || 'En ToyLand creemos que el juego es fundamental para el desarrollo infantil. Nos dedicamos a proporcionar juguetes de la más alta calidad que inspiren creatividad, aprendizaje y diversión sin límites.';
  const visionTitle = aboutContent.visionTitle || 'Nuestra Visión';
  const visionText = aboutContent.visionText || 'Ser la juguetería líder que conecta generaciones a través del juego, ofreciendo productos innovadores y experiencias memorables.';
  const valuesTitle = aboutContent.valuesTitle || 'Nuestros Valores';
  const valuesText = aboutContent.valuesText || 'Calidad, seguridad, diversión e innovación son los pilares que guían cada decisión en ToyLand.';
  const ctaTitle = aboutContent.ctaTitle || '¿Listo para explorar?';
  const ctaText = aboutContent.ctaText || 'Descubre nuestra increíble colección de juguetes';
  const ctaButton = aboutContent.ctaButton || 'Ver Productos';

  // Si está cargando, mostrar skeleton
  if (loadingAbout) {
    return (
      <div className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-12 bg-gray-300 rounded-lg mb-8 mx-auto max-w-md"></div>
              <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
                <div className="h-16 w-16 bg-gray-300 rounded-full mx-auto mb-4"></div>
                <div className="h-6 bg-gray-300 rounded mb-4"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded mb-2"></div>
                <div className="h-4 bg-gray-300 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Título principal */}
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
            {pageTitle.includes('ToyLand') ? (
              <>
                {pageTitle.split('ToyLand')[0]}
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  ToyLand
                </span>
                {pageTitle.split('ToyLand')[1]}
              </>
            ) : (
              <>
                {pageTitle.split(' ')[0]}{' '}
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {pageTitle.split(' ').slice(1).join(' ')}
                </span>
              </>
            )}
          </h1>

          {/* Sección de Misión */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">{heroEmoji}</div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">
                {missionTitle}
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                {missionText}
              </p>
            </div>
          </div>

          {/* Grid de Visión y Valores */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Visión */}
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center">
                <span className="text-2xl mr-2">🎯</span>
                {visionTitle}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {visionText}
              </p>
            </div>

            {/* Valores */}
            <div className="bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl p-6 hover:shadow-lg transition-shadow">
              <h3 className="text-xl font-bold text-gray-800 mb-3 flex items-center">
                <span className="text-2xl mr-2">💝</span>
                {valuesTitle}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {valuesText}
              </p>
            </div>
          </div>

          {/* Call to Action */}
          {ctaTitle && (
            <div className="bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 rounded-2xl p-8 text-white text-center">
              <h2 className="text-3xl font-bold mb-4">
                {ctaTitle}
              </h2>
              <p className="text-xl mb-6 opacity-90">
                {ctaText}
              </p>
              <Button
                size="lg"
                className="bg-white text-purple-600 hover:bg-gray-100"
                onClick={() => navigate('/products')}
              >
                {ctaButton}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AboutPage;