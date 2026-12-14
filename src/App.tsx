import { ReactNode, Suspense, lazy, useEffect, useRef } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from 'framer-motion';
import { BottomNav } from './components/BottomNav';
import { AudioPlayerProvider } from './context/AudioPlayerContext';
import { ToastProvider } from './context/ToastContext';
import { useTheme } from './hooks/useTheme';
import { LoginPage } from './pages/LoginPage';
import { VerifyPage } from './pages/VerifyPage';
import {
  getNotificationsEnabled,
  getReminderTime,
  getUserEmail,
  syncServiceWorkerReminder,
} from './utils/storage';

// Lazy load non-critical routes to keep initial bundle lightweight
const OnboardingPage = lazy(() =>
  import('./pages/OnboardingPage').then((m) => ({ default: m.OnboardingPage }))
);
const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const ModuleReaderPage = lazy(() =>
  import('./pages/ModuleReaderPage').then((m) => ({
    default: m.ModuleReaderPage,
  }))
);
const BonusReaderPage = lazy(() =>
  import('./pages/BonusReaderPage').then((m) => ({ default: m.BonusReaderPage }))
);
const ProgressPage = lazy(() =>
  import('./pages/ProgressPage').then((m) => ({ default: m.ProgressPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const TimerPage = lazy(() =>
  import('./pages/TimerPage').then((m) => ({ default: m.TimerPage }))
);
const ProtocoloReaderPage = lazy(() =>
  import('./pages/ProtocoloReaderPage').then((m) => ({ default: m.ProtocoloReaderPage }))
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-[var(--bg-primary)] px-8">
      <div className="flex w-full max-w-[220px] flex-col items-center gap-[8px]">
        <div className="photo-shimmer h-[10px] w-[70%] rounded-[6px]" />
        <div className="photo-shimmer h-[10px] w-[90%] rounded-[6px]" />
        <div className="photo-shimmer h-[10px] w-[50%] rounded-[6px]" />
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const email = getUserEmail();
  if (!email) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

function isDetailRoute(pathname: string): boolean {
  return (
    pathname.startsWith('/module/') ||
    pathname.startsWith('/bonus/') ||
    pathname.startsWith('/protocolo/') ||
    pathname === '/timer' ||
    pathname === '/settings/about'
  );
}

function isTabRoute(pathname: string): boolean {
  return (
    pathname === '/home' ||
    pathname === '/progress' ||
    pathname === '/settings'
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  const prefersReducedMotion = useReducedMotion();
  const prevPathRef = useRef(location.pathname);

  const prevIsDetail = isDetailRoute(prevPathRef.current);
  const currIsDetail = isDetailRoute(location.pathname);

  useEffect(() => {
    prevPathRef.current = location.pathname;
  }, [location.pathname]);

  const getVariants = () => {
    if (prefersReducedMotion) {
      return {
        initial: { opacity: 1, x: 0 },
        animate: { opacity: 1, x: 0, transition: { duration: 0 } },
        exit: { opacity: 1, x: 0, transition: { duration: 0 } },
      };
    }

    // Dashboard/Tab -> Detail: new page slides in from right, dashboard shifts -30px with 0.5 opacity
    if (currIsDetail) {
      return {
        initial: { x: '100%', opacity: 1 },
        animate: {
          x: 0,
          opacity: 1,
          transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
        },
        exit: {
          x: '100%',
          opacity: 1,
          transition: { duration: 0.25, ease: 'easeOut' as const },
        },
      };
    }

    // Detail -> Tab: dashboard slides back from left (-30px, 0.5 -> 0, 1)
    if (prevIsDetail && isTabRoute(location.pathname)) {
      return {
        initial: { x: -30, opacity: 0.5 },
        animate: {
          x: 0,
          opacity: 1,
          transition: { duration: 0.28, ease: 'easeOut' as const },
        },
        exit: {
          x: -30,
          opacity: 0.5,
          transition: { duration: 0.2, ease: 'easeOut' as const },
        },
      };
    }

    // Bottom nav tabs (Inicio <-> Progreso <-> Ajustes): 200ms easeInOut crossfade
    return {
      initial: { opacity: 0 },
      animate: {
        opacity: 1,
        transition: { duration: 0.2, ease: 'easeInOut' as const },
      },
      exit: {
        opacity: 0,
        transition: { duration: 0.2, ease: 'easeInOut' as const },
      },
    };
  };

  const variants = getVariants();

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={variants.initial}
          animate={variants.animate}
          exit={variants.exit}
          className="min-h-[100dvh] w-full overflow-x-hidden"
        >
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes location={location}>
              <Route path="/" element={<LoginPage />} />
              <Route
                path="/verify"
                element={
                  <ProtectedRoute>
                    <VerifyPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/onboarding"
                element={
                  <ProtectedRoute>
                    <OnboardingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/home"
                element={
                  <ProtectedRoute>
                    <HomePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/module/:id"
                element={
                  <ProtectedRoute>
                    <ModuleReaderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/bonus/:id"
                element={
                  <ProtectedRoute>
                    <BonusReaderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/progress"
                element={
                  <ProtectedRoute>
                    <ProgressPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings/about"
                element={
                  <ProtectedRoute>
                    <AboutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/protocolo/:id"
                element={
                  <ProtectedRoute>
                    <ProtocoloReaderPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/timer"
                element={
                  <ProtectedRoute>
                    <TimerPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </motion.div>
      </AnimatePresence>
      <BottomNav />
    </>
  );
}

export default function App() {
  useTheme();

  useEffect(() => {
    if (getNotificationsEnabled()) {
      void syncServiceWorkerReminder(true, getReminderTime());
    }
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AudioPlayerProvider>
          <BrowserRouter>
            <AnimatedRoutes />
          </BrowserRouter>
        </AudioPlayerProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
