import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  HomeIcon,
  ProgressIcon,
  SettingsIcon,
} from './icons/index.jsx';

const NAV_ITEMS = [
  { to: '/home', label: 'Inicio', Icon: HomeIcon },
  { to: '/progress', label: 'Progreso', Icon: ProgressIcon },
  { to: '/settings', label: 'Ajustes', Icon: SettingsIcon },
];

let hasAnimatedNavInSession = false;

export function resetBottomNavAnimationFlag(): void {
  hasAnimatedNavInSession = false;
}

export function BottomNav() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const [shouldAnimateEntrance] = useState(() => !hasAnimatedNavInSession);

  useEffect(() => {
    hasAnimatedNavInSession = true;
  }, []);

  const visible =
    location.pathname === '/home' ||
    location.pathname === '/progress' ||
    location.pathname === '/settings';

  if (!visible) return null;

  return (
    <motion.nav
      aria-label="Navegación principal"
      initial={
        shouldAnimateEntrance && !prefersReducedMotion
          ? { y: 64, opacity: 0 }
          : false
      }
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: 'easeOut' }}
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--border)] bg-[var(--bg-card)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="mx-auto grid h-[64px] max-w-2xl grid-cols-3 items-center">
        {NAV_ITEMS.map(({ to, label, Icon }) => {
          const isActive = location.pathname === to;
          const activeColor = isActive
            ? 'var(--accent-gold)'
            : 'var(--text-secondary)';

          return (
            <Link
              key={to}
              to={to}
              className="flex min-h-[48px] flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--accent-gold)]"
            >
              <span
                aria-hidden="true"
                className="mb-[4px] h-[4px] w-[4px] rounded-full transition-opacity duration-200"
                style={{
                  backgroundColor: 'var(--accent-gold)',
                  opacity: isActive ? 1 : 0,
                }}
              />
              <Icon size={22} color={activeColor} />
              <span
                className="mt-[4px] text-[11px] font-medium leading-none transition-colors duration-200"
                style={{ color: activeColor }}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
