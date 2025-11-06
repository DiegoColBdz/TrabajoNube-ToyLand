// src/utils/analytics.js

// Determinar si estamos en desarrollo o producción
const isDevelopment = import.meta.env.DEV;
const isProduction = import.meta.env.PROD;

// Función de log que funciona en ambos ambientes
const logAnalytics = (message, ...args) => {
  // En producción, solo loguear si hay un problema
  if (isDevelopment) {
    console.log(message, ...args);
  }
  // Opcional: Enviar logs a un servicio externo en producción
};

// Verificar que gtag esté disponible
const isGtagAvailable = () => {
  const available = typeof window !== 'undefined' && typeof window.gtag !== 'undefined';
  
  if (!available && isDevelopment) {
    console.warn('⚠️ Google Analytics no está disponible');
  }
  
  return available;
};

// Función para registrar eventos de navegación
export const trackPageView = (pageName, pageCategory = null) => {
  // SIEMPRE intentar enviar el evento, sin importar el ambiente
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    try {
      window.gtag('event', 'page_view_custom', {
        'event_category': 'Navegación',
        'event_label': pageName,
        'page_name': pageName,
        'page_category': pageCategory || 'General',
        'page_location': window.location.href,
        'page_path': window.location.pathname,
        'environment': isProduction ? 'production' : 'development'
      });
      
      logAnalytics('✅ GA Event: Vista de página -', pageName, pageCategory);
    } catch (error) {
      // En producción, silenciosamente fallar
      if (isDevelopment) {
        console.error('Error enviando evento:', error);
      }
    }
  }
};

// Función genérica para enviar eventos
export const registrarEvento = (nombreEvento, categoria, etiqueta) => {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    try {
      window.gtag('event', nombreEvento, {
        'event_category': categoria,
        'event_label': etiqueta,
        'environment': isProduction ? 'production' : 'development'
      });
      
      logAnalytics('✅ GA Event:', nombreEvento, '-', categoria, '-', etiqueta);
    } catch (error) {
      if (isDevelopment) {
        console.error('Error enviando evento:', error);
      }
    }
  }
};

// Función de inicialización con retry
export const initializeGA = () => {
  const maxRetries = 5;
  let retryCount = 0;
  
  const tryInit = () => {
    if (typeof window.gtag === 'function') {
      // GA está listo
      logAnalytics('✅ Google Analytics inicializado correctamente');
      
      // Enviar evento de inicialización
      registrarEvento('ga_initialized', 'Sistema', isProduction ? 'Producción' : 'Desarrollo');
      return true;
    } else if (retryCount < maxRetries) {
      retryCount++;
      // Reintentar en 1 segundo
      setTimeout(tryInit, 1000);
      logAnalytics(`⏳ Esperando GA... intento ${retryCount}/${maxRetries}`);
    } else {
      // Falló después de todos los intentos
      if (isDevelopment) {
        console.error('❌ No se pudo inicializar Google Analytics después de', maxRetries, 'intentos');
      }
    }
    return false;
  };
  
  // Iniciar el proceso
  setTimeout(tryInit, 100);
};