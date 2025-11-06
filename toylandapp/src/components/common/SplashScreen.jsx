import React, { useRef, useEffect, useState } from 'react';

const ParticleText = ({
  text = "ToyLand",
  fontSize = 120,
  particleCount = 3000,
  onComplete
}) => {
  const canvasRef = useRef(null);
  const mousePositionRef = useRef({ x: 0, y: 0 });
  const isTouchingRef = useRef(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Configurar tamaño del canvas
    const updateCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      setIsMobile(window.innerWidth < 768);
    };

    updateCanvasSize();

    let particles = [];
    let textImageData = null;
    let animationId;
    let startTime = Date.now();

    // Colores que coinciden con ToyLand
    const colors = [
      '#ec4899', // pink-500
      '#a855f7', // purple-500
      '#8b5cf6', // violet-500
      '#f97316', // orange-500
      '#ef4444', // red-500
      '#06b6d4', // cyan-500
    ];

    // Crear imagen del texto
    function createTextImage() {
      if (!ctx || !canvas) return;

      ctx.fillStyle = 'white';
      ctx.save();

      // Configurar texto
      const textSize = isMobile ? fontSize / 2.5 : fontSize;
      ctx.font = `bold ${textSize}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Dibujar texto centrado
      ctx.fillText(text, canvas.width / 2, canvas.height / 2);
      ctx.restore();

      // Capturar píxeles
      textImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    // Crear una partícula
    function createParticle() {
      if (!textImageData) return null;

      const data = textImageData.data;

      // Intentar encontrar un píxel válido
      for (let attempt = 0; attempt < 100; attempt++) {
        const x = Math.floor(Math.random() * canvas.width);
        const y = Math.floor(Math.random() * canvas.height);

        // Si hay píxel blanco en esta posición
        if (data[(y * canvas.width + x) * 4 + 3] > 128) {
          return {
            x,
            y,
            baseX: x,
            baseY: y,
            size: Math.random() * 2 + 0.8,
            life: Math.random() * 100 + 150,
            opacity: 1,
            color: colors[Math.floor(Math.random() * colors.length)],
            glowIntensity: Math.random() * 0.5 + 0.5,
          };
        }
      }
      return null;
    }

    // Crear partículas iniciales
    function createInitialParticles() {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        const particle = createParticle();
        if (particle) particles.push(particle);
      }
    }

    // Loop de animación
    function animate() {
      if (!ctx || !canvas) return;

      const currentTime = Date.now();
      const elapsed = (currentTime - startTime) / 1000; // segundos transcurridos

      // Limpiar canvas con gradiente que coincide con el home
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#7c3aed'); // purple-600
      gradient.addColorStop(0.3, '#ec4899'); // pink-500
      gradient.addColorStop(0.7, '#f97316'); // orange-500
      gradient.addColorStop(1, '#ef4444'); // red-500
      
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const { x: mouseX, y: mouseY } = mousePositionRef.current;
      const maxDistance = isMobile ? 80 : 120;

      // Animar cada partícula
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Calcular distancia al mouse
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        let currentColor = p.color;

        // Si está cerca del mouse
        if (distance < maxDistance && (isTouchingRef.current || !("ontouchstart" in window))) {
          // Dispersar partícula
          const force = (maxDistance - distance) / maxDistance;
          const angle = Math.atan2(dy, dx);
          const moveX = Math.cos(angle) * force * 40;
          const moveY = Math.sin(angle) * force * 40;

          p.x = p.baseX - moveX;
          p.y = p.baseY - moveY;
          currentColor = '#fbbf24'; // yellow-400 cuando se dispersa
        } else {
          // Regresar a posición original
          p.x += (p.baseX - p.x) * 0.12;
          p.y += (p.baseY - p.y) * 0.12;
        }

        // Efecto de fade out después de 1.5 segundos (más rápido)
        if (elapsed > 1.5) {
          p.opacity -= 0.04; // fade más rápido
          if (p.opacity <= 0) {
            particles.splice(i, 1);
            i--;
            continue;
          }
        }

        // Aplicar opacidad
        ctx.save();
        ctx.globalAlpha = p.opacity;
        
        // Dibujar partícula con color vibrante
        ctx.fillStyle = currentColor;
        ctx.fillRect(p.x, p.y, p.size, p.size);
        
        // Efecto de brillo colorido
        if (p.opacity > 0.3) {
          ctx.shadowColor = currentColor;
          ctx.shadowBlur = 3 * p.glowIntensity;
          ctx.fillStyle = currentColor;
          ctx.fillRect(p.x - 0.5, p.y - 0.5, p.size + 1, p.size + 1);
          ctx.shadowBlur = 0;
        }
        
        ctx.restore();

        // Manejar vida de la partícula
        p.life--;
        if (p.life <= 0 && elapsed < 1.5) {
          const newParticle = createParticle();
          if (newParticle) {
            particles[i] = newParticle;
          } else {
            particles.splice(i, 1);
            i--;
          }
        }
      }

      // Continuar animación o terminar (duración total: 2.5 segundos)
      if (particles.length > 0 || elapsed < 2.5) {
        animationId = requestAnimationFrame(animate);
      } else {
        // Terminar splash screen
        setIsVisible(false);
        setTimeout(() => {
          if (onComplete) onComplete();
        }, 300);
      }
    }

    // Inicializar
    createTextImage();
    createInitialParticles();
    animationId = requestAnimationFrame(animate);

    // Event handlers
    const handleResize = () => {
      updateCanvasSize();
      createTextImage();
      createInitialParticles();
    };

    const handleMouseMove = (e) => {
      mousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleTouchMove = (e) => {
      if (e.touches.length > 0) {
        e.preventDefault();
        mousePositionRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }
    };

    const handleTouchStart = () => {
      isTouchingRef.current = true;
    };

    const handleTouchEnd = () => {
      isTouchingRef.current = false;
      mousePositionRef.current = { x: 0, y: 0 };
    };

    // Agregar event listeners
    window.addEventListener("resize", handleResize);
    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvas.addEventListener("touchstart", handleTouchStart);
    canvas.addEventListener("touchend", handleTouchEnd);

    // Cleanup
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchend", handleTouchEnd);
    };
  }, [text, fontSize, particleCount, isMobile, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400">
      <canvas
        ref={canvasRef}
        className="w-full h-full touch-none cursor-pointer"
        aria-label={`Interactive particle effect with text: ${text}`}
      />
      
      {/* Instrucciones sutiles con colores que coinciden */}
      <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 text-white/80 text-sm animate-pulse text-center font-semibold">
        {isMobile ? "✨ Toca para dispersar" : "✨ Mueve el mouse para interactuar"}
      </div>
      
      {/* Loading indicator con colores de ToyLand */}
      <div className="absolute top-10 left-1/2 transform -translate-x-1/2">
        <div className="flex space-x-2">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full animate-bounce ${
                i === 0 ? 'bg-yellow-300' : 
                i === 1 ? 'bg-pink-300' : 'bg-purple-300'
              }`}
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      </div>

      {/* Logo adicional flotante */}
      <div className="absolute top-1/4 left-1/2 transform -translate-x-1/2 text-6xl animate-bounce">
        🧸
      </div>
    </div>
  );
};

export default ParticleText;