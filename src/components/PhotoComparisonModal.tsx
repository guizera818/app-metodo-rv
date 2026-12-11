import {
  PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowsHorizontalIcon, XIcon } from './icons/index.jsx';
import { EvolutionMilestone } from '../utils/storage';

export interface EvolutionPhotoItem {
  night: EvolutionMilestone;
  label: string;
  dataUrl: string;
}

interface PhotoComparisonModalProps {
  isOpen: boolean;
  photos: EvolutionPhotoItem[];
  initialNight: EvolutionMilestone | null;
  onClose: () => void;
}

export function PhotoComparisonModal({
  isOpen,
  photos,
  initialNight,
  onClose,
}: PhotoComparisonModalProps) {
  const [sliderPercent, setSliderPercent] = useState(50);
  const [pairIndex, setPairIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);

  const pairs = useMemo(() => {
    if (photos.length < 2) return [];
    if (photos.length === 2) {
      return [[photos[0], photos[1]]];
    }
    // 3 photos: 1vs6, 1vs12, 6vs12
    const p1 = photos.find((p) => p.night === 1);
    const p6 = photos.find((p) => p.night === 6);
    const p12 = photos.find((p) => p.night === 12);
    const list: [EvolutionPhotoItem, EvolutionPhotoItem][] = [];
    if (p1 && p6) list.push([p1, p6]);
    if (p1 && p12) list.push([p1, p12]);
    if (p6 && p12) list.push([p6, p12]);
    return list;
  }, [photos]);

  useEffect(() => {
    if (!isOpen) return;
    setSliderPercent(50);
    if (pairs.length === 3 && initialNight) {
      if (initialNight === 12) setPairIndex(1); // 1vs12
      else if (initialNight === 6) setPairIndex(0); // 1vs6
      else setPairIndex(1);
    } else {
      setPairIndex(0);
    }
  }, [isOpen, initialNight, pairs.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const updateSliderFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPercent(Math.max(0, Math.min(100, pct)));
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateSliderFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const singlePhoto =
    photos.length === 1
      ? photos[0]
      : photos.find((p) => p.night === initialNight) || photos[0];

  const activePair = pairs[pairIndex] || pairs[0];

  return (
    <AnimatePresence>
      {isOpen && photos.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 px-4"
        >
          {/* Close X top-right */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label="Cerrar comparación"
            className="fixed top-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full text-white/80 hover:text-white"
          >
            <XIcon size={22} color="currentColor" />
          </button>

          {photos.length === 1 && singlePhoto ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center"
            >
              <img
                src={singlePhoto.dataUrl}
                alt={singlePhoto.label}
                className="max-h-[75dvh] max-w-[90vw] rounded-[12px] object-contain"
              />
              <span className="mt-4 text-sm font-medium text-white">
                {singlePhoto.label}
              </span>
            </div>
          ) : activePair ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-[440px] flex-col items-center"
            >
              {/* Before / After Slider Container */}
              <div
                ref={containerRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative aspect-square w-[90vw] max-w-[420px] cursor-ew-resize touch-none overflow-hidden rounded-[14px] bg-black select-none"
              >
                {/* Right / Later image (base) */}
                <img
                  src={activePair[1].dataUrl}
                  alt={activePair[1].label}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />

                {/* Left / Earlier image (clipped) */}
                <img
                  src={activePair[0].dataUrl}
                  alt={activePair[0].label}
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  style={{
                    clipPath: `inset(0 ${100 - sliderPercent}% 0 0)`,
                  }}
                />

                {/* Top-left & Top-right Labels */}
                <span className="pointer-events-none absolute top-3 left-3 rounded-[6px] bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                  {activePair[0].label}
                </span>
                <span className="pointer-events-none absolute top-3 right-3 rounded-[6px] bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                  {activePair[1].label}
                </span>

                {/* Vertical 3px white divider + 32px circular handle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0"
                  style={{ left: `${sliderPercent}%` }}
                >
                  <div className="h-full w-[3px] -translate-x-1/2 bg-white shadow" />
                  <div className="absolute top-1/2 left-0 flex h-[32px] w-[32px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#1A1A1A] shadow-lg">
                    <ArrowsHorizontalIcon size={16} color="#1A1A1A" />
                  </div>
                </div>
              </div>

              {/* Dots / Pair Selector if 3 photos exist */}
              {pairs.length === 3 && (
                <div className="mt-5 flex items-center gap-4">
                  {pairs.map((pair, idx) => {
                    const active = idx === pairIndex;
                    return (
                      <button
                        key={`${pair[0].night}-${pair[1].night}`}
                        type="button"
                        onClick={() => setPairIndex(idx)}
                        aria-label={`Comparar ${pair[0].label} y ${pair[1].label}`}
                        className="flex items-center gap-1.5 py-1"
                      >
                        <span
                          className="block rounded-full transition-all duration-200"
                          style={{
                            width: active ? '10px' : '7px',
                            height: active ? '10px' : '7px',
                            backgroundColor: active
                              ? 'var(--accent-gold)'
                              : 'rgba(255,255,255,0.4)',
                          }}
                        />
                        <span
                          className={`text-xs ${
                            active ? 'font-medium text-white' : 'text-white/50'
                          }`}
                        >
                          {pair[0].night} vs {pair[1].night}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : null}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
