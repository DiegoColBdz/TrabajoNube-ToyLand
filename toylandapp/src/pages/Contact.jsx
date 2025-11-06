// src/pages/Contact.jsx
import React, { useEffect } from 'react';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useContentful } from '../hooks/useContentful';
import { trackPageView } from '../utils/analytics';

const ContactPage = () => {
  // Obtener contenido desde Contentful
  const { data: contactData, loading: loadingContact } = useContentful('contactPage', false);
  const contactContent = contactData[0] || {};

  // Trackear cuando se carga la página de Contacto
  useEffect(() => {
    trackPageView('Contacto');
  }, []);

  // Valores con fallbacks
  const pageTitle = contactContent.pageTitle || 'Contáctanos';
  const infoTitle = contactContent.infoTitle || 'Información de Contacto';
  const phoneNumber = contactContent.phoneNumber || '+1 (555) 123-4567';
  const email = contactContent.email || 'info@toyland.com';
  const address = contactContent.address || '123 Toy Street\nFun City, FC 12345';
  const hoursTitle = contactContent.hoursTitle || 'Horarios de Atención';
  const weekdaysLabel = contactContent.weekdaysLabel || 'Lunes - Viernes:';
  const weekdaysHours = contactContent.weekdaysHours || '9:00 AM - 8:00 PM';
  const saturdayLabel = contactContent.saturdayLabel || 'Sábados:';
  const saturdayHours = contactContent.saturdayHours || '10:00 AM - 6:00 PM';
  const sundayLabel = contactContent.sundayLabel || 'Domingos:';
  const sundayHours = contactContent.sundayHours || '12:00 PM - 5:00 PM';

  // Campos opcionales
  const whatsappNumber = contactContent.whatsappNumber;
  const mapUrl = contactContent.mapUrl;
  const additionalInfo = contactContent.additionalInfo;

  // Si está cargando, mostrar skeleton
  if (loadingContact) {
    return (
      <div className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-12 bg-gray-300 rounded-lg mb-8 mx-auto max-w-sm"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white rounded-2xl shadow-lg p-8">
                  <div className="h-8 bg-gray-300 rounded mb-6"></div>
                  <div className="space-y-4">
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded"></div>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8">
                  <div className="h-8 bg-gray-300 rounded mb-6"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded"></div>
                    <div className="h-4 bg-gray-300 rounded"></div>
                  </div>
                </div>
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
            {pageTitle}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Información de Contacto */}
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <span className="text-purple-600 mr-2">📞</span>
                {infoTitle}
              </h2>

              <div className="space-y-4">
                {/* Teléfono */}
                <div className="flex items-center space-x-3 group hover:text-purple-600 transition-colors">
                  <Phone className="text-purple-600" size={20} />
                  <div>
                    <p className="text-sm text-gray-500">Teléfono</p>
                    <a href={`tel:${phoneNumber.replace(/\s/g, '')}`} className="text-gray-700 group-hover:text-purple-600 font-medium">
                      {phoneNumber}
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-center space-x-3 group hover:text-purple-600 transition-colors">
                  <Mail className="text-purple-600" size={20} />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <a href={`mailto:${email}`} className="text-gray-700 group-hover:text-purple-600 font-medium">
                      {email}
                    </a>
                  </div>
                </div>

                {/* Dirección */}
                <div className="flex items-start space-x-3">
                  <MapPin className="text-purple-600 mt-1" size={20} />
                  <div>
                    <p className="text-sm text-gray-500">Dirección</p>
                    <p className="text-gray-700 whitespace-pre-line font-medium">
                      {address}
                    </p>
                    {mapUrl && (
                      <a
                        href={mapUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-600 text-sm hover:underline mt-1 inline-block"
                      >
                        Ver en Google Maps →
                      </a>
                    )}
                  </div>
                </div>

                {/* WhatsApp (opcional) */}
                {whatsappNumber && (
                  <div className="flex items-center space-x-3 group hover:text-green-600 transition-colors">
                    <span className="text-2xl">💬</span>
                    <div>
                      <p className="text-sm text-gray-500">WhatsApp</p>
                      <a
                        href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-700 group-hover:text-green-600 font-medium"
                      >
                        {whatsappNumber}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Información adicional (opcional) */}
              {additionalInfo && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <p className="text-sm text-gray-600 whitespace-pre-line">
                    {additionalInfo}
                  </p>
                </div>
              )}
            </div>

            {/* Horarios de Atención */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <Clock className="text-purple-600 mr-2" size={24} />
                {hoursTitle}
              </h2>

              <div className="space-y-4">
                {/* Lunes - Viernes */}
                <div className="flex justify-between items-center pb-3 border-b border-purple-100">
                  <span className="font-semibold text-gray-700">{weekdaysLabel}</span>
                  <span className={`text-gray-600 ${weekdaysHours.toLowerCase().includes('cerrado') ? 'text-red-500' : ''}`}>
                    {weekdaysHours}
                  </span>
                </div>

                {/* Sábados */}
                <div className="flex justify-between items-center pb-3 border-b border-purple-100">
                  <span className="font-semibold text-gray-700">{saturdayLabel}</span>
                  <span className={`text-gray-600 ${saturdayHours.toLowerCase().includes('cerrado') ? 'text-red-500' : ''}`}>
                    {saturdayHours}
                  </span>
                </div>

                {/* Domingos */}
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">{sundayLabel}</span>
                  <span className={`text-gray-600 ${sundayHours.toLowerCase().includes('cerrado') ? 'text-red-500' : ''}`}>
                    {sundayHours}
                  </span>
                </div>
              </div>

              {/* Nota especial sobre horarios */}
              <div className="mt-6 p-4 bg-white/50 rounded-lg">
                <p className="text-sm text-gray-600 text-center">
                  📅 Horarios especiales en días festivos
                </p>
              </div>
            </div>
          </div>

          {/* Formulario de contacto opcional */}
          <div className="mt-8 bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 rounded-2xl p-8 text-white text-center">
            <h2 className="text-2xl font-bold mb-4">
              ¿Tienes alguna pregunta?
            </h2>
            <p className="text-lg opacity-90 mb-6">
              No dudes en contactarnos. ¡Estamos aquí para ayudarte!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={`mailto:${email}`}
                className="inline-block bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
              >
                Enviar Email
              </a>
              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-green-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;