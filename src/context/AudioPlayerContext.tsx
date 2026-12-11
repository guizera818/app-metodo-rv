import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { getAudioPosition, saveAudioPosition } from '../utils/storage';

interface AudioPlayerContextValue {
  isPlaying: boolean;
  hasStarted: boolean;
  hasError: boolean;
  webAudioSupported: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  analyser: AnalyserNode | null;
  togglePlay: () => void;
  play: () => void;
  pause: () => void;
  seekTo: (seconds: number) => void;
  seekBy: (deltaSeconds: number) => void;
  setPlaybackRate: (rate: number) => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

const AUDIO_SRC = '/audio/ichi-ni-san-guiado.mp3';

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [webAudioSupported, setWebAudioSupported] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(600);
  const [playbackRate, setPlaybackRateState] = useState(1);

  const ensureAudioGraph = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl || sourceRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) {
        setWebAudioSupported(false);
        return;
      }
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const source = ctx.createMediaElementSource(audioEl);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      sourceRef.current = source;
      analyserRef.current = analyser;
    } catch {
      setWebAudioSupported(false);
    }
  }, []);

  // Save playback position every 5 seconds while playing
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      if (audioRef.current) {
        saveAudioPosition(audioRef.current.currentTime, 'b1');
      }
    }, 5000);
    return () => window.clearInterval(interval);
  }, [isPlaying]);

  const play = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl || hasError) return;
    ensureAudioGraph();
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    audioEl
      .play()
      .then(() => {
        setIsPlaying(true);
        setHasStarted(true);
      })
      .catch(() => {
        // Autoplay or decoding blocked
      });
  }, [ensureAudioGraph, hasError]);

  const pause = useCallback(() => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    audioEl.pause();
    setIsPlaying(false);
    saveAudioPosition(audioEl.currentTime, 'b1');
  }, []);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const seekTo = useCallback((seconds: number) => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    const maxDur = Number.isFinite(audioEl.duration) ? audioEl.duration : duration;
    const clamped = Math.max(0, Math.min(maxDur, seconds));
    audioEl.currentTime = clamped;
    setCurrentTime(clamped);
    saveAudioPosition(clamped, 'b1');
  }, [duration]);

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const base = audioRef.current ? audioRef.current.currentTime : currentTime;
      seekTo(base + deltaSeconds);
    },
    [currentTime, seekTo]
  );

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  // Initialize time if saved previously when audio loads metadata
  const handleLoadedMetadata = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      setDuration(audioEl.duration);
    }
    const saved = getAudioPosition('b1');
    if (saved && saved.time > 0 && audioEl.currentTime === 0 && !isPlaying) {
      // Keep currentTime at 0 until user chooses via resume toast on /bonus/b1
    }
  };

  return (
    <AudioPlayerContext.Provider
      value={{
        isPlaying,
        hasStarted,
        hasError,
        webAudioSupported,
        currentTime,
        duration,
        playbackRate,
        analyser: analyserRef.current,
        togglePlay,
        play,
        pause,
        seekTo,
        seekBy,
        setPlaybackRate,
      }}
    >
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        preload="metadata"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setHasStarted(false);
          saveAudioPosition(0, 'b1');
        }}
        onError={() => {
          setHasError(true);
          setIsPlaying(false);
        }}
      />
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useGlobalAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useGlobalAudioPlayer must be used within AudioPlayerProvider');
  }
  return ctx;
}
