import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckIcon, ChevronLeftIcon } from '../components/icons/index.jsx';
import { useToast } from '../context/ToastContext';
import {
  completeNextNight,
  logRitualSession,
  setCertificateEarned,
} from '../utils/storage';

const ZONE_DURATION_SECONDS = 200; // 3 minutes 20 seconds per zone (10 min total)

const ZONES = [
  { id: 'laterales', name: 'Laterales', number: 1 },
  { id: 'corona', name: 'Corona', number: 2 },
  { id: 'frente', name: 'Frente', number: 3 },
];

type TimerStatus = 'idle' | 'running' | 'paused' | 'transitioning' | 'completed';

function formatSingleMinuteClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function TimerPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [zoneIndex, setZoneIndex] = useState(0);
  const [zoneElapsed, setZoneElapsed] = useState(0);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [completedNightNum, setCompletedNightNum] = useState<number>(1);
  const hasRecordedRef = useRef(false);

  const confettiParticles = useMemo(
    () =>
      Array.from({ length: 26 }, (_, idx) => ({
        id: idx,
        leftPercent: ((idx * 37) % 94) + 3,
        driftX: (idx % 2 === 0 ? 1 : -1) * (16 + (idx % 5) * 10),
        delay: (idx % 6) * 0.08,
        size: idx % 3 === 0 ? 8 : 6,
        isSquare: idx % 2 === 0,
        opacity: 0.35 + ((idx % 6) / 6) * 0.65,
      })),
    []
  );

  const playSoftBell = (freq = 528) => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.0);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 2.1);
      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 2300);
    } catch {
      // Ignore audio block
    }
  };

  const triggerVibrate = (pattern: number[]) => {
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      // Vibrate not supported
    }
  };

  // Main countdown tick when running
  useEffect(() => {
    if (status !== 'running') return;
    const interval = window.setInterval(() => {
      setZoneElapsed((prev) => {
        if (prev + 1 >= ZONE_DURATION_SECONDS) {
          // End of current zone
          if (zoneIndex < ZONES.length - 1) {
            setStatus('transitioning');
            triggerVibrate([100, 50, 100]);
            playSoftBell(528);
            return ZONE_DURATION_SECONDS;
          } else {
            // All 3 zones completed!
            setStatus('completed');
            triggerVibrate([200, 100, 200, 100, 200]);
            playSoftBell(660);
            if (!hasRecordedRef.current) {
              hasRecordedRef.current = true;
              const updatedNights = completeNextNight();
              const count = updatedNights.filter(Boolean).length;
              const recordedNight = Math.max(1, count);
              setCompletedNightNum(recordedNight);
              if (count === 12) {
                setCertificateEarned(true);
              }
              logRitualSession(10);
              showToast({
                message: `Noche ${recordedNight} registrada`,
                accent: true,
              });
            }
            return ZONE_DURATION_SECONDS;
          }
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [status, zoneIndex, showToast]);

  // Brief 1-second pause between zones before resetting and continuing
  useEffect(() => {
    if (status !== 'transitioning') return;
    const t = window.setTimeout(() => {
      setZoneIndex((prev) => Math.min(ZONES.length - 1, prev + 1));
      setZoneElapsed(0);
      setStatus('running');
    }, 1000);
    return () => window.clearTimeout(t);
  }, [status]);

  const handleStart = () => {
    hasRecordedRef.current = false;
    setZoneIndex(0);
    setZoneElapsed(0);
    setStatus('running');
    playSoftBell(528);
    showToast('Sesión iniciada');
  };

  const handlePause = () => setStatus('paused');
  const handleContinue = () => setStatus('running');

  const handleCancel = () => {
    setStatus('idle');
    setZoneIndex(0);
    setZoneElapsed(0);
  };

  const currentZone = ZONES[zoneIndex];
  const remaining = Math.max(0, ZONE_DURATION_SECONDS - zoneElapsed);
  const fillRatio =
    status === 'completed'
      ? 1
      : Math.min(1, zoneElapsed / ZONE_DURATION_SECONDS);

  const radius = 114;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - fillRatio);

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Subtle Ambient Background Pulse while Running (disabled under reduced-motion) */}
      <motion.div
        aria-hidden="true"
        animate={
          status === 'running'
            ? prefersReducedMotion
              ? { opacity: 0.05 }
              : { opacity: [0.02, 0.08, 0.02] }
            : { opacity: 0 }
        }
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : {
                duration: 8,
                repeat: status === 'running' ? Infinity : 0,
                ease: 'easeInOut',
              }
        }
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at center, var(--accent-gold) 0%, transparent 68%)',
        }}
      />

      {/* Gold Confetti Particles on Completion */}
      <AnimatePresence>
        {status === 'completed' && !prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
          >
            {confettiParticles.map((p) => (
              <motion.div
                key={p.id}
                initial={{
                  y: -24,
                  x: 0,
                  opacity: p.opacity,
                  rotate: 0,
                }}
                animate={{
                  y: '105vh',
                  x: p.driftX,
                  opacity: [p.opacity, p.opacity, 0],
                  rotate: 220,
                }}
                transition={{
                  duration: 2,
                  delay: p.delay,
                  ease: 'easeOut',
                }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: `${p.leftPercent}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  borderRadius: p.isSquare ? '2px' : '9999px',
                  backgroundColor: 'var(--accent-gold)',
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Top Bar: Back button only (no title) */}
      <header
        className="relative z-20 flex h-[52px] items-center px-3"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <button
          type="button"
          onClick={() => navigate('/home')}
          aria-label="Volver al inicio"
          className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-start"
        >
          <ChevronLeftIcon size={20} color="var(--text-primary)" />
        </button>
      </header>

      {/* Centered Timer Content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-12">
        {/* Phase Indicator above circle */}
        {status !== 'completed' ? (
          <div className="mb-7 flex min-h-[44px] flex-col items-center text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentZone.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                className="flex flex-col items-center"
              >
                <span className="text-[14px] font-light uppercase tracking-widest text-[var(--text-primary)]">
                  {currentZone.name}
                </span>
                <span className="mt-1 text-[12px] text-[var(--text-secondary)]">
                  Zona {currentZone.number} de 3
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          <div className="mb-7 min-h-[44px]" />
        )}

        {/* 240px Timer Circle */}
        <motion.div
          animate={
            status === 'completed' && !prefersReducedMotion
              ? { scale: [1, 1.05, 1] }
              : { scale: 1 }
          }
          transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: 'easeOut' }}
          style={{ willChange: 'transform' }}
          className="relative flex h-[240px] w-[240px] items-center justify-center"
        >
          <svg className="h-full w-full -rotate-90" viewBox="0 0 240 240">
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="var(--border)"
              strokeWidth="4"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="var(--accent-gold)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: prefersReducedMotion ? 'none' : 'stroke-dashoffset 300ms linear',
              }}
            />
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            {status === 'completed' ? (
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: 'easeOut' }}
                className="flex items-center justify-center"
              >
                <CheckIcon size={48} color="var(--accent-gold)" />
              </motion.div>
            ) : (
              <span className="text-[48px] font-extralight leading-none tabular-nums text-[var(--text-primary)]">
                {formatSingleMinuteClock(remaining)}
              </span>
            )}
          </div>
        </motion.div>

        {/* Completion Copy */}
        {status === 'completed' && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.35 }}
            className="mt-6 text-center"
          >
            <p className="text-[20px] font-semibold text-[var(--accent-gold)]">
              ¡Ritual completado!
            </p>
            <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">
              Noche {completedNightNum} registrada
            </p>
          </motion.div>
        )}

        {/* Controls below circle (40px gap) */}
        <div className="mt-[40px] flex w-full max-w-[280px] flex-col items-center">
          {status === 'idle' && (
            <button
              type="button"
              onClick={handleStart}
              className="cta-button min-h-[48px] w-full max-w-[240px] rounded-[12px] bg-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-white"
            >
              Comenzar Ritual
            </button>
          )}

          {(status === 'running' || status === 'transitioning') && (
            <div className="flex w-full items-center justify-center gap-4">
              <button
                type="button"
                onClick={handlePause}
                className="ghost-button min-h-[48px] flex-1 rounded-[12px] border border-[var(--accent-gold)] bg-transparent px-4 py-3 text-sm font-semibold uppercase tracking-wide text-[var(--accent-gold)]"
              >
                Pausar
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="ghost-button min-h-[48px] px-4 py-3 text-sm font-medium text-[var(--text-secondary)]"
              >
                Cancelar
              </button>
            </div>
          )}

          {status === 'paused' && (
            <div className="flex w-full items-center justify-center gap-4">
              <button
                type="button"
                onClick={handleContinue}
                className="cta-button min-h-[48px] flex-1 rounded-[12px] bg-[var(--accent-gold)] px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white"
              >
                Continuar
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="ghost-button min-h-[48px] px-4 py-3 text-sm font-medium text-[var(--text-secondary)]"
              >
                Cancelar
              </button>
            </div>
          )}

          {status === 'completed' && (
            <button
              type="button"
              onClick={() => navigate('/home')}
              className="cta-button min-h-[48px] w-full max-w-[240px] rounded-[12px] bg-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-white"
            >
              Volver al inicio
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
