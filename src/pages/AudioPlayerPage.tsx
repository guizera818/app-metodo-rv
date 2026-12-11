import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeftIcon,
  Forward15Icon,
  PauseIcon,
  PlayIcon,
  Rewind15Icon,
} from '../components/icons/index.jsx';
import { useGlobalAudioPlayer } from '../context/AudioPlayerContext';
import { getAudioPosition, markBonusRead, saveAudioPosition } from '../utils/storage';

const SPEEDS = [0.75, 1, 1.25, 1.5];
const BAR_COUNT = 24;

function formatMmSs(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function AudioPlayerPage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const {
    isPlaying,
    hasStarted,
    hasError,
    webAudioSupported,
    currentTime,
    duration,
    playbackRate,
    analyser,
    togglePlay,
    seekTo,
    seekBy,
    setPlaybackRate,
  } = useGlobalAudioPlayer();

  const [barHeights, setBarHeights] = useState<number[]>(() =>
    Array.from({ length: BAR_COUNT }, () => 8)
  );

  // Resume toast for saved audio position
  const [resumeTime, setResumeTime] = useState<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    markBonusRead('b1');
  }, []);

  useEffect(() => {
    const saved = getAudioPosition('b1');
    if (saved && saved.time >= 5 && !isPlaying && !hasStarted) {
      setResumeTime(saved.time);
      toastTimerRef.current = window.setTimeout(() => {
        seekTo(saved.time);
        setResumeTime(null);
      }, 5000);
    }
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const dismissToast = () => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setResumeTime(null);
  };

  const handleContinueAudio = () => {
    if (resumeTime !== null) {
      seekTo(resumeTime);
    }
    dismissToast();
  };

  const handleRestartAudio = () => {
    seekTo(0);
    saveAudioPosition(0, 'b1');
    dismissToast();
  };

  // Drive 24 circular bars via Web Audio AnalyserNode when playing
  useEffect(() => {
    if (!isPlaying) {
      setBarHeights(Array.from({ length: BAR_COUNT }, () => 8));
      return;
    }

    if (!webAudioSupported || !analyser) {
      return;
    }

    let rafId = 0;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const updateBars = () => {
      analyser.getByteFrequencyData(dataArray);
      const next = Array.from({ length: BAR_COUNT }, (_, idx) => {
        const binIndex = Math.floor((idx / BAR_COUNT) * bufferLength);
        const val = dataArray[binIndex] || 0;
        // Scale to 8px..60px
        const scaled = 8 + (val / 255) * 52;
        return Math.round(Math.max(8, Math.min(60, scaled)));
      });
      setBarHeights(next);
      rafId = window.requestAnimationFrame(updateBars);
    };

    rafId = window.requestAnimationFrame(updateBars);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, webAudioSupported, analyser]);

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Top Bar (same 52px bar as PDF reader) */}
      <header
        className="fixed top-0 left-0 right-0 z-30 border-b border-[var(--border)]/50 backdrop-blur-[12px]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div className="mx-auto flex h-[52px] max-w-2xl items-center justify-between px-3">
          <button
            type="button"
            onClick={() => navigate('/home')}
            aria-label="Volver al inicio"
            className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-start"
          >
            <ChevronLeftIcon size={20} color="var(--text-primary)" />
          </button>

          <h1 className="max-w-[60vw] truncate text-center text-[14px] font-medium text-[var(--text-primary)]">
            Audio Guiado Ichi Ni San
          </h1>

          <div className="w-[44px]" />
        </div>
      </header>

      {/* Centered Content */}
      <main className="flex flex-1 flex-col items-center overflow-y-auto px-4 pt-[72px] pb-10">
        {hasError ? (
          <p className="max-w-xs text-center text-[15px] text-[var(--text-secondary)]">
            Audio no disponible en este momento.
          </p>
        ) : (
          <div className="flex w-full max-w-md flex-col items-center">
            {/* 200px Visualization Circle */}
            <div className="relative flex h-[200px] w-[200px] items-center justify-center rounded-full border-2 border-[var(--border)] bg-[var(--bg-card)]">
              {webAudioSupported ? (
                <div className="relative h-full w-full">
                  {barHeights.map((h, idx) => {
                    const angle = (idx / BAR_COUNT) * 360;
                    return (
                      <div
                        key={idx}
                        className="absolute top-1/2 left-1/2 origin-bottom"
                        style={{
                          width: '3px',
                          height: `${h}px`,
                          backgroundColor: 'var(--accent-gold)',
                          borderRadius: '9999px',
                          transform: `translate(-50%, -100%) rotate(${angle}deg) translateY(-34px)`,
                          transition: isPlaying
                            ? 'height 70ms linear'
                            : 'height 250ms ease',
                        }}
                      />
                    );
                  })}
                  <div className="absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-gold)] opacity-70" />
                </div>
              ) : (
                <motion.div
                  animate={
                    isPlaying && !prefersReducedMotion
                      ? { scale: [1, 1.15, 1], opacity: [0.4, 0.85, 0.4] }
                      : { scale: 1, opacity: isPlaying ? 0.8 : 0.4 }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          duration: 2.2,
                          repeat: isPlaying ? Infinity : 0,
                          ease: 'easeInOut',
                        }
                  }
                  className="h-[110px] w-[110px] rounded-full border-2 border-[var(--accent-gold)]"
                />
              )}
            </div>

            {/* Current Time / Duration (32px gap) */}
            <div className="mt-[32px] text-[14px] tabular-nums text-[var(--text-secondary)]">
              {formatMmSs(currentTime)} / {formatMmSs(duration)}
            </div>

            {/* Seek Bar (16px gap, 40px horizontal padding) */}
            <div className="mt-[16px] w-full px-[40px]">
              <input
                type="range"
                min={0}
                max={duration || 600}
                step={0.5}
                value={currentTime}
                aria-label="Posición del audio"
                onChange={(e) => seekTo(Number(e.target.value))}
                className="ritual-seek-slider w-full cursor-pointer"
                style={{
                  background: `linear-gradient(to right, var(--accent-gold) ${progressPct}%, var(--border) ${progressPct}%)`,
                }}
              />
            </div>

            {/* Playback Controls (32px gap) */}
            <div className="mt-[32px] flex items-center justify-center gap-7">
              <button
                type="button"
                onClick={() => seekBy(-15)}
                aria-label="Retroceder 15 segundos"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]"
              >
                <Rewind15Icon size={20} color="currentColor" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
                className="cta-button flex h-[64px] w-[64px] items-center justify-center rounded-full bg-[var(--accent-gold)] text-white shadow-lg"
              >
                {isPlaying ? (
                  <PauseIcon size={24} color="#FFFFFF" />
                ) : (
                  <PlayIcon size={24} color="#FFFFFF" />
                )}
              </button>

              <button
                type="button"
                onClick={() => seekBy(15)}
                aria-label="Adelantar 15 segundos"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent-gold)]"
              >
                <Forward15Icon size={20} color="currentColor" />
              </button>
            </div>

            {/* Playback Speed Selector (40px gap) */}
            <div className="mt-[40px] flex flex-col items-center">
              <span className="text-[12px] text-[var(--text-secondary)]">
                Velocidad
              </span>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {SPEEDS.map((speed) => {
                  const active = playbackRate === speed;
                  return (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => setPlaybackRate(speed)}
                      className={`rounded-[20px] px-[14px] py-[6px] text-[12px] font-medium transition-colors ${
                        active
                          ? 'bg-[var(--accent-gold)] text-white'
                          : 'border border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {speed}x
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Saved Audio Position Toast */}
      <AnimatePresence>
        {resumeTime !== null && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: 'easeOut' }}
            className="fixed bottom-[20px] left-1/2 z-40 w-[calc(100%-32px)] max-w-[320px] -translate-x-1/2 rounded-[12px] border border-[var(--border)] bg-[var(--bg-card)] p-[16px] shadow-lg"
          >
            <p className="text-center text-sm font-medium text-[var(--text-primary)]">
              ¿Continuar en el minuto {formatMmSs(resumeTime)}?
            </p>
            <div className="mt-3 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={handleContinueAudio}
                className="ghost-button min-h-[44px] px-2 text-sm font-semibold text-[var(--accent-gold)]"
              >
                Continuar
              </button>
              <button
                type="button"
                onClick={handleRestartAudio}
                className="ghost-button min-h-[44px] px-2 text-sm text-[var(--text-secondary)]"
              >
                Desde el inicio
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
