import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTheme } from '../hooks/useTheme';

export interface ToastOptions {
  message: string;
  duration?: number;
  icon?: ReactNode;
  accent?: boolean;
  actionLabel?: string;
  onAction?: () => void;
}

interface QueuedToast extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  showToast: (options: ToastOptions | string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [queue, setQueue] = useState<QueuedToast[]>([]);
  const [activeToast, setActiveToast] = useState<QueuedToast | null>(null);
  const nextIdRef = useRef(1);
  const dismissTimerRef = useRef<number | null>(null);
  const gapTimerRef = useRef<number | null>(null);

  const showToast = useCallback((options: ToastOptions | string) => {
    const normalized: ToastOptions =
      typeof options === 'string' ? { message: options } : options;
    const item: QueuedToast = {
      ...normalized,
      id: nextIdRef.current++,
    };
    setQueue((prev) => [...prev, item]);
  }, []);

  // Pop next toast when none is active, waiting 200ms between consecutive toasts
  useEffect(() => {
    if (activeToast || queue.length === 0) return;

    gapTimerRef.current = window.setTimeout(() => {
      setQueue((prev) => {
        if (prev.length === 0) return prev;
        const [next, ...rest] = prev;
        setActiveToast(next);
        return rest;
      });
    }, 200);

    return () => {
      if (gapTimerRef.current) {
        window.clearTimeout(gapTimerRef.current);
      }
    };
  }, [activeToast, queue]);

  // Auto-dismiss active toast
  useEffect(() => {
    if (!activeToast) return;
    const duration = activeToast.duration ?? 3000;
    dismissTimerRef.current = window.setTimeout(() => {
      setActiveToast(null);
    }, duration);

    return () => {
      if (dismissTimerRef.current) {
        window.clearTimeout(dismissTimerRef.current);
      }
    };
  }, [activeToast]);

  const handleActionClick = () => {
    if (activeToast?.onAction) {
      activeToast.onAction();
    }
    setActiveToast(null);
  };

  const shadowValue =
    theme === 'dark'
      ? '0 4px 20px rgba(0, 0, 0, 0.4)'
      : '0 4px 20px rgba(0, 0, 0, 0.15)';

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed left-0 right-0 z-[60] flex justify-center px-4"
        style={{
          top: 'calc(20px + env(safe-area-inset-top, 0px))',
        }}
      >
        <AnimatePresence mode="wait">
          {activeToast && (
            <motion.div
              key={activeToast.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -60 }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : {
                      opacity: 1,
                      y: 0,
                      transition: {
                        type: 'spring',
                        stiffness: 380,
                        damping: 28,
                        duration: 0.3,
                      },
                    }
              }
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: -60,
                      transition: { duration: 0.2, ease: 'easeIn' },
                    }
              }
              style={{ boxShadow: shadowValue }}
              className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-[12px] border border-[var(--border)] bg-[var(--bg-card)] px-[20px] py-[14px]"
            >
              {activeToast.icon && (
                <span className="shrink-0">{activeToast.icon}</span>
              )}
              <span
                className={`text-[14px] leading-snug ${
                  activeToast.accent
                    ? 'font-medium text-[var(--accent-gold)]'
                    : 'text-[var(--text-primary)]'
                }`}
              >
                {activeToast.message}
              </span>
              {activeToast.actionLabel && activeToast.onAction && (
                <button
                  type="button"
                  onClick={handleActionClick}
                  className="ghost-button shrink-0 text-[13px] font-semibold text-[var(--accent-gold)]"
                >
                  {activeToast.actionLabel}
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
