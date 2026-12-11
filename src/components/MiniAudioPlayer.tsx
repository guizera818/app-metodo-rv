import { useNavigate } from 'react-router-dom';
import { useGlobalAudioPlayer } from '../context/AudioPlayerContext';
import { PauseIcon, PlayIcon } from './icons/index.jsx';

export function MiniAudioPlayer() {
  const navigate = useNavigate();
  const { isPlaying, hasStarted, currentTime, duration, hasError, togglePlay } =
    useGlobalAudioPlayer();

  const isVisible =
    !hasError && (isPlaying || (hasStarted && currentTime > 0 && currentTime < duration));

  if (!isVisible) return null;

  return (
    <div
      className="fixed left-0 right-0 z-20 border-t border-[var(--border)] bg-[var(--bg-card)]"
      style={{
        bottom: 'calc(64px + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="mx-auto flex h-[52px] max-w-2xl items-center justify-between px-[20px]">
        <button
          type="button"
          onClick={() => navigate('/bonus/b1')}
          className="flex min-h-[44px] flex-1 items-center text-left text-[13px] font-medium text-[var(--text-primary)]"
        >
          <span>{isPlaying ? '▶ Audio Guiado' : '⏸ Audio Guiado'}</span>
        </button>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pausar audio' : 'Reproducir audio'}
          className="flex h-[32px] w-[32px] items-center justify-center rounded-full bg-[var(--accent-gold)] text-white"
        >
          {isPlaying ? (
            <PauseIcon size={14} color="#FFFFFF" />
          ) : (
            <PlayIcon size={14} color="#FFFFFF" />
          )}
        </button>
      </div>
    </div>
  );
}
