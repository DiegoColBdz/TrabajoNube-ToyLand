// src/components/common/Footer.jsx
// ACTUALIZACIÓN: Agregar el hook para categorías

import React from 'react';
import { Link } from 'react-router-dom';
import { useContentful } from '../../hooks/useContentful';

const Footer = () => {
  // Obtener configuración del footer desde Contentful
  const { data: footerData, loading: loadingFooter } = useContentful('siteFooter', false);
  const footerConfig = footerData[0] || {};
  
  // NUEVO: Obtener categorías desde Contentful
  const { data: categoriesData, loading: loadingCategories } = useContentful('category', false);
  
  // Ordenar y filtrar categorías activas
  const categories = [...categoriesData]
    .filter(cat => cat.isActive !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  
  // ... resto de las configuraciones del footer (sin cambios) ...
  const companyName = footerConfig.companyName || 'ToyLand';
  const companyLogo = footerConfig.companyLogo || '🧸';
  const companyDescription = footerConfig.companyDescription || 'La mejor juguetería online. Diversión garantizada para toda la familia.';
  const phoneNumber = footerConfig.phoneNumber || '+1 (555) 123-4567';
  const email = footerConfig.email || 'info@toyland.com';
  const address = footerConfig.address || '123 Toy Street, Fun City';
  const showQuickLinks = footerConfig.showQuickLinks !== false;
  const quickLinksTitle = footerConfig.quickLinksTitle || 'Enlaces Rápidos';
  const showCategories = footerConfig.showCategories !== false;
  const categoriesTitle = footerConfig.categoriesTitle || 'Categorías';
  const showContact = footerConfig.showContact !== false;
  const contactTitle = footerConfig.contactTitle || 'Contacto';
  const copyrightText = footerConfig.copyrightText || `© 2025 ${companyName}. Todos los derechos reservados.`;
  const backgroundColor = footerConfig.backgroundColor || 'gray-800';
  const newsletterTitle = footerConfig.newsletterTitle || '';
  const newsletterPlaceholder = footerConfig.newsletterPlaceholder || 'Tu email';
  const newsletterButton = footerConfig.newsletterButton || 'Suscribir';
  
  // Procesar enlaces de redes sociales
  const processSocialLinks = () => {
    if (!footerConfig.socialLinks) return [];
    
    const links = footerConfig.socialLinks.split('\n').filter(link => link.trim());
    return links.map(link => {
      const [platform, url] = link.split('|');
      return { platform: platform?.trim(), url: url?.trim() };
    }).filter(item => item.platform && item.url);
  };
  
  const socialLinks = processSocialLinks();
  
  // Obtener el ícono para cada red social
  const getSocialIcon = (platform) => {
    const icons = {
      facebook: '📘',
      instagram: '📷',
      twitter: '🐦',
      youtube: '📺',
      tiktok: '🎵',
      linkedin: '💼',
      whatsapp: '💬'
    };
    return icons[platform.toLowerCase()] || '🔗';
  };
  
  // Mapear colores de fondo
  const bgColorClass = {
    'gray-800': 'bg-gray-800',
    'gray-900': 'bg-gray-900',
    'black': 'bg-black',
    'purple-900': 'bg-purple-900',
    'red-900': 'bg-red-900',
    'blue-900': 'bg-blue-900'
  }[backgroundColor] || 'bg-gray-800';
  
  // Si está cargando
  if (loadingFooter || loadingCategories) {
    return (
      <footer className="bg-gray-800 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-center">
            <div className="animate-pulse">
              <div className="h-8 w-32 bg-gray-700 rounded mb-4"></div>
              <div className="h-4 w-64 bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className={`${bgColorClass} text-white py-12`}>
      <div className="container mx-auto px-4">
        {/* Newsletter Section */}
        {newsletterTitle && (
          <div className="border-b border-gray-700 pb-8 mb-8">
            <div className="max-w-md mx-auto text-center">
              <h3 className="text-xl font-bold mb-4">{newsletterTitle}</h3>
              <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder={newsletterPlaceholder}
                  className="flex-1 px-4 py-2 rounded-lg bg-white/10 border border-white/20 focus:outline-none focus:border-white/40 placeholder-gray-400"
                />
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all"
                >
                  {newsletterButton}
                </button>
              </form>
            </div>
          </div>
        )}
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-2xl">{companyLogo}</span>
              </div>
              <span className="text-2xl font-bold">{companyName}</span>
            </div>
            <p className="text-gray-300 mb-4">
              {companyDescription}
            </p>
            {/* Social Links */}
            {socialLinks.length > 0 && (
              <div className="flex space-x-3">
                {socialLinks.map((link, index) => (
                  <a
                    key={index}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-2xl hover:scale-110 transition-transform"
                    title={link.platform}
                  >
                    {getSocialIcon(link.platform)}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          {showQuickLinks && (
            <div>
              <h3 className="font-bold mb-4">{quickLinksTitle}</h3>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Inicio
                  </Link>
                </li>
                <li>
                  <Link to="/products" className="hover:text-white transition-colors">
                    Productos
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    Nosotros
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contacto
                  </Link>
                </li>
              </ul>
            </div>
          )}

          {/* Categories - ACTUALIZADO CON CONTENTFUL */}
          {showCategories && (
            <div>
              <h3 className="font-bold mb-4">{categoriesTitle}</h3>
              <ul className="space-y-2 text-gray-300">
                {categories.length > 0 ? (
                  categories.map((category) => (
                    <li key={category.slug}>
                      <Link 
                        to={`/products/${category.slug}`} 
                        className="hover:text-white transition-colors flex items-center space-x-1"
                      >
                        <span>{category.icon}</span>
                        <span>{category.name}</span>
                      </Link>
                    </li>
                  ))
                ) : (
                  <li className="text-gray-400 text-sm">No hay categorías disponibles</li>
                )}
              </ul>
            </div>
          )}

          {/* Contact Info */}
          {showContact && (
            <div>
              <h3 className="font-bold mb-4">{contactTitle}</h3>
              <ul className="space-y-2 text-gray-300">
                {phoneNumber && (
                  <li className="flex items-center">
                    <span className="mr-2">📞</span>
                    <span>{phoneNumber}</span>
                  </li>
                )}
                {email && (
                  <li className="flex items-center">
                    <span className="mr-2">📧</span>
                    <a href={`mailto:${email}`} className="hover:text-white transition-colors">
                      {email}
                    </a>
                  </li>
                )}
                {address && (
                  <li className="flex items-start">
                    <span className="mr-2 mt-1">📍</span>
                    <span>{address}</span>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-300">
          <p>{copyrightText}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;