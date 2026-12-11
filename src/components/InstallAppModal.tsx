import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { XIcon } from './icons/index.jsx';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PlatformTab = 'android' | 'iphone';

const ANDROID_STEPS = [
  'Toca los tres puntitos (⋮) arriba a la derecha de tu navegador',
  'Busca y toca «Añadir a pantalla de inicio»',
  'Toca «Añadir» para confirmar',
  '¡Listo! Ya tienes el ícono en tu pantalla',
];

const IPHONE_STEPS = [
  'Toca el ícono de compartir (□↑) abajo en el centro',
  'Desliza hacia arriba y toca «Añadir a inicio»',
  'Toca «Añadir» arriba a la derecha',
  '¡Listo! Ya tienes el ícono en tu pantalla',
];

export function InstallAppModal({ isOpen, onClose }: InstallAppModalProps) {
  const { isIOS, isInstallable, isInstalled, install } = usePWAInstall();
  const [activeTab, setActiveTab] = useState<PlatformTab>(() =>
    isIOS ? 'iphone' : 'android'
  );

  useEffect(() => {
    if (isIOS) {
      setActiveTab('iphone');
    }
  }, [isIOS]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const steps = activeTab === 'android' ? ANDROID_STEPS : IPHONE_STEPS;

  const handleNativeInstall = async () => {
    const accepted = await install();
    if (accepted) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[8px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[360px] rounded-[20px] bg-[var(--bg-card)] p-6 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <h2
                id="install-modal-title"
                className="text-[18px] font-semibold text-[var(--text-primary)]"
              >
                Instalar como App
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
              >
                <XIcon size={20} color="currentColor" />
              </button>
            </div>

            {/* Platform Tabs */}
            <div className="mt-5 grid grid-cols-2 gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'android'}
                onClick={() => setActiveTab('android')}
                className={`min-h-[40px] rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'android'
                    ? 'bg-[var(--accent-gold)] text-white'
                    : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Android
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'iphone'}
                onClick={() => setActiveTab('iphone')}
                className={`min-h-[40px] rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'iphone'
                    ? 'bg-[var(--accent-gold)] text-white'
                    : 'bg-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                iPhone
              </button>
            </div>

            {/* Steps */}
            <div className="mt-6 space-y-4">
              {steps.map((text, index) => {
                const isFinalStep = index === steps.length - 1;
                return (
                  <div key={`${activeTab}-${index}`} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-gold)] text-[13px] font-bold text-white">
                      {index + 1}
                    </span>
                    <p
                      className={`text-[14px] leading-[1.5] ${
                        isFinalStep
                          ? 'font-medium text-[var(--accent-gold)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {text}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Optional 1-tap native install when browser supports beforeinstallprompt */}
            {activeTab === 'android' && isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={handleNativeInstall}
                className="cta-button mt-6 w-full rounded-[12px] bg-[var(--accent-gold)] px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white"
              >
                Instalar ahora
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
