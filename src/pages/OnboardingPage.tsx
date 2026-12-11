import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PanInfo, motion } from 'framer-motion';

const TOTAL_SLIDES = 4;

export function OnboardingPage() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 375
  );

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setViewportWidth(containerRef.current.clientWidth);
      } else {
        setViewportWidth(window.innerWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const offsetThreshold = viewportWidth * 0.18;
    const velocityThreshold = 300;

    if (
      (info.offset.x < -offsetThreshold || info.velocity.x < -velocityThreshold) &&
      currentSlide < TOTAL_SLIDES - 1
    ) {
      setCurrentSlide((prev) => prev + 1);
    } else if (
      (info.offset.x > offsetThreshold || info.velocity.x > velocityThreshold) &&
      currentSlide > 0
    ) {
      setCurrentSlide((prev) => prev - 1);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)] select-none"
    >
      <motion.div
        drag="x"
        dragConstraints={{
          left: -((TOTAL_SLIDES - 1) * viewportWidth),
          right: 0,
        }}
        dragElastic={0.18}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
        animate={{ x: -(currentSlide * viewportWidth) }}
        transition={{ type: 'spring', stiffness: 280, damping: 32 }}
        className="flex h-full cursor-grab active:cursor-grabbing"
        style={{ width: viewportWidth * TOTAL_SLIDES }}
      >
        {/* Slide 1 */}
        <section
          className="flex h-full shrink-0 flex-col items-center justify-center px-8"
          style={{ width: viewportWidth }}
          aria-label="Diapositiva 1"
        >
          <p className="max-w-[280px] text-center text-[24px] font-light leading-snug text-[var(--text-primary)]">
            Este programa es tuyo para siempre
          </p>
          <div
            aria-hidden="true"
            className="mt-[16px] h-[1px] w-[40px] bg-[var(--accent-gold)]"
          />
        </section>

        {/* Slide 2 */}
        <section
          className="flex h-full shrink-0 flex-col items-center justify-center px-8"
          style={{ width: viewportWidth }}
          aria-label="Diapositiva 2"
        >
          <div className="flex max-w-[280px] flex-col items-center gap-[8px] text-center text-[24px] font-light leading-snug text-[var(--text-primary)]">
            <span>Dos noches por semana.</span>
            <span>Diez minutos.</span>
            <span>Eso es todo.</span>
          </div>
        </section>

        {/* Slide 3 */}
        <section
          className="flex h-full shrink-0 flex-col items-center justify-center px-8"
          style={{ width: viewportWidth }}
          aria-label="Diapositiva 3"
        >
          <p className="max-w-[280px] text-center text-[24px] font-light leading-snug text-[var(--text-primary)]">
            Tu progreso queda guardado aquí
          </p>
        </section>

        {/* Slide 4 */}
        <section
          className="flex h-full shrink-0 flex-col items-center justify-center px-8"
          style={{ width: viewportWidth }}
          aria-label="Diapositiva 4"
        >
          <p className="max-w-[280px] text-center text-[24px] font-medium leading-snug text-[var(--accent-gold)]">
            Comencemos tu primera noche
          </p>
          <button
            type="button"
            onClick={() => navigate('/home', { replace: true })}
            className="cta-button mt-[24px] w-full max-w-[240px] rounded-[12px] bg-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-white"
          >
            Comenzar
          </button>
        </section>
      </motion.div>

      {/* Dot indicators at bottom (32px from bottom) */}
      <div
        className="pointer-events-auto fixed bottom-[32px] left-1/2 flex -translate-x-1/2 items-center gap-3"
        aria-label="Progreso de bienvenida"
      >
        {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
          const isActive = idx === currentSlide;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Ir a la diapositiva ${idx + 1}`}
              className="flex h-6 w-6 items-center justify-center bg-transparent p-0"
            >
              <span
                className="block rounded-full transition-all duration-200"
                style={{
                  width: isActive ? '8px' : '6px',
                  height: isActive ? '8px' : '6px',
                  backgroundColor: isActive
                    ? 'var(--accent-gold)'
                    : 'var(--text-secondary)',
                  opacity: isActive ? 1 : 0.4,
                }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
