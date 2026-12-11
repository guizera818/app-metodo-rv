import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { resetBottomNavAnimationFlag } from '../components/BottomNav';
import {
  extractFirstName,
  getIsFirstVisit,
  getUserEmail,
  setIsFirstVisit,
} from '../utils/storage';

type VerifyStage = 'verifying' | 'confirmed' | 'preparing' | 'welcome' | 'fadeout';

export function VerifyPage() {
  const navigate = useNavigate();
  const [stage, setStage] = useState<VerifyStage>('verifying');
  const firstName = extractFirstName(getUserEmail());

  // Prevent back navigation to login during verification & ensure nav animates on arrival
  useEffect(() => {
    resetBottomNavAnimationFlag();
    window.history.pushState(null, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, '', window.location.href);
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Exact timeline sequence
  useEffect(() => {
    const t1 = window.setTimeout(() => setStage('confirmed'), 2000);
    const t2 = window.setTimeout(() => setStage('preparing'), 3500);
    const t3 = window.setTimeout(() => setStage('welcome'), 5000);
    const t4 = window.setTimeout(() => setStage('fadeout'), 6500);
    const t5 = window.setTimeout(() => {
      const firstVisit = getIsFirstVisit();
      if (firstVisit) {
        setIsFirstVisit(false);
        navigate('/onboarding', { replace: true });
      } else {
        navigate('/home', { replace: true });
      }
    }, 7000);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(t5);
    };
  }, [navigate]);

  const isConfirmedOrAfter = stage !== 'verifying';

  const getMessage = () => {
    switch (stage) {
      case 'verifying':
        return {
          key: 'verifying',
          text: 'Verificando tu compra...',
          className: 'text-[15px] text-[var(--text-secondary)]',
        };
      case 'confirmed':
        return {
          key: 'confirmed',
          text: 'Acceso confirmado',
          className: 'text-[15px] text-[var(--success)] font-medium',
        };
      case 'preparing':
        return {
          key: 'preparing',
          text: 'Preparando tu programa...',
          className: 'text-[15px] text-[var(--text-secondary)]',
        };
      case 'welcome':
      case 'fadeout':
        return {
          key: 'welcome',
          text: `¡Bienvenida, ${firstName}!`,
          className: 'text-[18px] font-semibold text-[var(--accent-gold)]',
        };
    }
  };

  const currentMessage = getMessage();

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === 'fadeout' ? 0 : 1 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[var(--bg-primary)] px-6"
    >
      {/* 80px Ring */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          scale: stage === 'confirmed' ? [1, 1.1, 1] : 1,
        }}
        transition={{
          opacity: { duration: 0.35 },
          scale: { duration: 0.4, ease: 'easeInOut' },
        }}
        className="relative flex h-[80px] w-[80px] items-center justify-center"
      >
        {!isConfirmedOrAfter ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
            className="h-[80px] w-[80px] rounded-full border-[3px] border-[var(--accent-gold)] border-t-transparent"
          />
        ) : (
          <motion.div
            initial={{ borderColor: 'var(--accent-gold)' }}
            animate={{ borderColor: 'var(--success)' }}
            transition={{ duration: 0.3 }}
            className="flex h-[80px] w-[80px] items-center justify-center rounded-full border-[3px]"
            style={{ borderColor: 'var(--success)' }}
          >
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="text-[28px] leading-none text-[var(--success)]"
              aria-hidden="true"
            >
              ✓
            </motion.span>
          </motion.div>
        )}
      </motion.div>

      {/* Crossfading text below ring (24px gap) */}
      <div className="mt-[24px] flex min-h-[28px] items-center justify-center text-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={currentMessage.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: 0.25,
              ease: 'easeOut',
            }}
            className={currentMessage.className}
          >
            {currentMessage.text}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
