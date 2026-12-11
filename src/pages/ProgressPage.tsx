import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CompletionCertificateModal } from '../components/CompletionCertificateModal';
import {
  EvolutionPhotoItem,
  PhotoComparisonModal,
} from '../components/PhotoComparisonModal';
import {
  CameraIcon,
  CheckIcon,
  MinusIcon,
  PlusIcon,
  UnlockIcon,
} from '../components/icons/index.jsx';
import { useToast } from '../context/ToastContext';
import { PROGRAM_BONUSES, PROGRAM_MODULES } from '../data/programData';
import {
  EvolutionMilestone,
  LigaEntry,
  addLigaEntry,
  clearAllEvolutionPhotos,
  getBachanEasterEggShown,
  getCertificateEarned,
  getCompletedNights,
  getDaysSinceFirstLogin,
  getEvolutionPhoto,
  getLigaEntries,
  saveEvolutionPhoto,
} from '../utils/storage';

const PHOTO_MILESTONES: { night: EvolutionMilestone; label: string }[] = [
  { night: 1, label: 'Noche 1' },
  { night: 6, label: 'Noche 6' },
  { night: 12, label: 'Noche 12' },
];

function formatShortSpanishDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

async function resizeImageToDataUrl(file: File, maxDim = 800): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read error'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image decode error'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function ProgressPage() {
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();

  const [completedNights, setCompletedNights] = useState<boolean[]>(() =>
    getCompletedNights()
  );
  const [justCompletedIndex, setJustCompletedIndex] = useState<number | null>(
    null
  );

  // Debounced localStorage write for completedNights (500ms, flushed on unmount)
  const nightsDirtyRef = useRef(false);
  const nightsDebounceRef = useRef<number | null>(null);
  const latestNightsRef = useRef(completedNights);
  latestNightsRef.current = completedNights;

  useEffect(() => {
    if (!nightsDirtyRef.current) return;
    if (nightsDebounceRef.current) {
      window.clearTimeout(nightsDebounceRef.current);
    }
    nightsDebounceRef.current = window.setTimeout(() => {
      nightsDirtyRef.current = false;
      localStorage.setItem(
        'completedNights',
        JSON.stringify(latestNightsRef.current)
      );
    }, 500);
    return () => {
      if (nightsDebounceRef.current) {
        window.clearTimeout(nightsDebounceRef.current);
      }
    };
  }, [completedNights]);

  useEffect(() => {
    return () => {
      if (nightsDirtyRef.current) {
        localStorage.setItem(
          'completedNights',
          JSON.stringify(latestNightsRef.current)
        );
      }
    };
  }, []);

  // Liga tracker (500ms debounced save)
  const [ligaEntries, setLigaEntries] = useState<LigaEntry[]>(() =>
    getLigaEntries()
  );
  const [ligaValue, setLigaValue] = useState<number>(() => {
    const entries = getLigaEntries();
    return entries.length > 0 ? entries[0].value : 3;
  });
  const ligaDirtyRef = useRef(false);
  const ligaDebounceRef = useRef<number | null>(null);
  const latestLigaValueRef = useRef(ligaValue);
  latestLigaValueRef.current = ligaValue;

  useEffect(() => {
    if (!ligaDirtyRef.current) return;
    if (ligaDebounceRef.current) {
      window.clearTimeout(ligaDebounceRef.current);
    }
    ligaDebounceRef.current = window.setTimeout(() => {
      ligaDirtyRef.current = false;
      setLigaEntries(addLigaEntry(latestLigaValueRef.current));
    }, 500);
    return () => {
      if (ligaDebounceRef.current) {
        window.clearTimeout(ligaDebounceRef.current);
      }
    };
  }, [ligaValue]);

  useEffect(() => {
    return () => {
      if (ligaDirtyRef.current) {
        addLigaEntry(latestLigaValueRef.current);
      }
    };
  }, []);

  // Evolution photos
  const [photos, setPhotos] = useState<
    Record<EvolutionMilestone, string | null>
  >(() => ({
    1: getEvolutionPhoto(1),
    6: getEvolutionPhoto(6),
    12: getEvolutionPhoto(12),
  }));
  const [loadingPhotoSlot, setLoadingPhotoSlot] =
    useState<EvolutionMilestone | null>(null);
  const [comparisonNight, setComparisonNight] =
    useState<EvolutionMilestone | null>(null);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const [retakeMilestone, setRetakeMilestone] =
    useState<EvolutionMilestone | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const captureTargetRef = useRef<EvolutionMilestone>(1);
  const longPressTimerRef = useRef<number | null>(null);
  const didLongPressRef = useRef(false);

  // Certificate modal
  const [certificateEarned, setCertificateEarnedState] = useState(() =>
    getCertificateEarned()
  );
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [certShowEasterEgg, setCertShowEasterEgg] = useState(false);

  const completedCount = completedNights.filter(Boolean).length;
  const currentNightIndex = completedNights.findIndex((done) => !done);
  const daysCount = getDaysSinceFirstLogin();

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        window.clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  const handleTapNight = (idx: number) => {
    if (idx !== currentNightIndex) return;

    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(50);
      }
    } catch {
      // Ignore if vibrate unsupported
    }

    setJustCompletedIndex(idx);
    const updated = [...completedNights];
    updated[idx] = true;
    nightsDirtyRef.current = true;
    setCompletedNights(updated);

    const newCount = updated.filter(Boolean).length;

    // Check newly unlocked modules or bonuses at exact unlock night
    const unlockedItems: string[] = [];
    PROGRAM_MODULES.forEach((m) => {
      if (m.locked && m.unlockAfterNight === newCount) {
        unlockedItems.push(m.title);
      }
    });
    PROGRAM_BONUSES.forEach((b) => {
      if (b.locked && b.unlockAfterNight === newCount) {
        unlockedItems.push(b.title);
      }
    });

    if (newCount < 12) {
      showToast({
        message: `Noche ${newCount} registrada`,
        accent: true,
      });
    }

    if (unlockedItems.length > 0) {
      showToast({
        message: `¡Desbloqueaste: ${unlockedItems.join(', ')}!`,
        icon: <UnlockIcon size={16} color="var(--accent-gold)" />,
        accent: true,
      });
    }

    // Trigger Completion Certificate if Night 12 just finished
    if (newCount === 12) {
      setCertificateEarnedState(true);
      const shouldShowEasterEgg = !getBachanEasterEggShown();
      window.setTimeout(() => {
        setCertShowEasterEgg(shouldShowEasterEgg);
        setIsCertModalOpen(true);
      }, 800);
    }
  };

  const handleAdjustLiga = (delta: number) => {
    setLigaValue((prev) => {
      const next = Math.max(1, Math.min(10, prev + delta));
      if (next !== prev) {
        ligaDirtyRef.current = true;
      }
      return next;
    });
  };

  const triggerCameraForMilestone = (night: EvolutionMilestone) => {
    captureTargetRef.current = night;
    setRetakeMilestone(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const targetNight = captureTargetRef.current;
    setLoadingPhotoSlot(targetNight);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 800);
      const ok = saveEvolutionPhoto(targetNight, dataUrl);
      if (ok) {
        setPhotos((prev) => ({ ...prev, [targetNight]: dataUrl }));
        showToast('Foto guardada');
      } else {
        showToast({
          message:
            'No hay espacio para guardar la foto. Intenta borrar fotos anteriores.',
          duration: 5000,
          actionLabel: 'Borrar fotos',
          onAction: () => {
            clearAllEvolutionPhotos();
            setPhotos({ 1: null, 6: null, 12: null });
            showToast('Fotos anteriores eliminadas');
          },
        });
      }
    } catch {
      showToast('No se pudo procesar la foto seleccionada.');
    } finally {
      setLoadingPhotoSlot(null);
    }
  };

  const availablePhotos: EvolutionPhotoItem[] = PHOTO_MILESTONES.filter(
    (m) => Boolean(photos[m.night])
  ).map((m) => ({
    night: m.night,
    label: m.label,
    dataUrl: photos[m.night] as string,
  }));

  const currentLigaDisplay =
    ligaEntries.length > 0
      ? String(ligaEntries[0].value)
      : ligaDirtyRef.current
        ? String(ligaValue)
        : '--';

  return (
    <div
      className="min-h-[100dvh] bg-[var(--bg-primary)] px-[20px] pb-[100px] text-[var(--text-primary)]"
      style={{
        paddingTop: 'calc(20px + env(safe-area-inset-top, 0px))',
      }}
    >
      <div className="mx-auto max-w-2xl">
        {/* Section A — Header */}
        <header>
          <h1 className="text-[22px] font-semibold text-[var(--text-primary)]">
            Tu Progreso
          </h1>
          <p className="mt-[4px] text-[14px] text-[var(--text-secondary)]">
            Ritual de las 12 Noches
          </p>
        </header>

        {/* Section B — Night Grid (4x3, 56px circles, 16px gap) */}
        <section aria-label="Calendario de 12 noches" className="mt-[28px]">
          <div className="mx-auto grid max-w-[272px] grid-cols-4 justify-items-center gap-[16px]">
            {completedNights.map((isCompleted, idx) => {
              const isCurrent = idx === currentNightIndex;
              const isNewlyCompleted = justCompletedIndex === idx;

              if (isCompleted) {
                return (
                  <div
                    key={idx}
                    aria-label={`Noche ${idx + 1} completada`}
                    className="relative flex h-[56px] w-[56px] items-center justify-center overflow-hidden rounded-full"
                    style={{
                      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.1)',
                    }}
                  >
                    <motion.div
                      initial={
                        isNewlyCompleted && !prefersReducedMotion
                          ? { scale: 0 }
                          : false
                      }
                      animate={{ scale: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.3,
                        ease: 'easeOut',
                      }}
                      className="absolute inset-0 rounded-full bg-[var(--accent-gold)]"
                    />
                    <motion.div
                      initial={
                        isNewlyCompleted && !prefersReducedMotion
                          ? { scale: 0 }
                          : false
                      }
                      animate={{
                        scale:
                          isNewlyCompleted && !prefersReducedMotion
                            ? [0, 1.2, 1]
                            : 1,
                      }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.4,
                        ease: 'easeOut',
                      }}
                      className="relative z-10 flex items-center justify-center"
                    >
                      <CheckIcon size={16} color="#FFFFFF" />
                    </motion.div>
                  </div>
                );
              }

              if (isCurrent) {
                return (
                  <motion.button
                    key={idx}
                    type="button"
                    onClick={() => handleTapNight(idx)}
                    aria-label={`Completar Noche ${idx + 1}`}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : {
                            boxShadow: [
                              '0 0 0 4px rgba(212, 168, 67, 0)',
                              '0 0 0 4px rgba(212, 168, 67, 0.2)',
                              '0 0 0 4px rgba(212, 168, 67, 0)',
                            ],
                          }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : {
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }
                    }
                    className="flex h-[56px] w-[56px] items-center justify-center rounded-full border-2 border-dashed border-[var(--accent-gold)] bg-transparent text-[16px] font-medium tabular-nums text-[var(--accent-gold)]"
                  >
                    {idx + 1}
                  </motion.button>
                );
              }

              return (
                <div
                  key={idx}
                  aria-label={`Noche ${idx + 1} pendiente`}
                  className="flex h-[56px] w-[56px] items-center justify-center rounded-full border-2 border-[var(--border)] bg-transparent text-[16px] font-normal tabular-nums text-[var(--text-secondary)]"
                >
                  {idx + 1}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section C — Hair Tie Tracker ("La prueba de la liga") */}
        <section className="mt-[32px] rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] p-[20px]">
          <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
            La prueba de la liga
          </h2>
          <p className="mt-[4px] text-[13px] text-[var(--text-secondary)]">
            ¿Cuántas vueltas da tu liga hoy?
          </p>

          <div className="mt-[16px] flex items-center justify-center gap-6">
            <button
              type="button"
              onClick={() => handleAdjustLiga(-1)}
              disabled={ligaValue <= 1}
              aria-label="Disminuir vueltas"
              className="ghost-button flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] disabled:opacity-40"
            >
              <MinusIcon size={16} color="currentColor" />
            </button>

            <span className="min-w-[48px] text-center text-[40px] font-extralight leading-none tabular-nums text-[var(--accent-gold)]">
              {ligaValue}
            </span>

            <button
              type="button"
              onClick={() => handleAdjustLiga(1)}
              disabled={ligaValue >= 10}
              aria-label="Aumentar vueltas"
              className="ghost-button flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-secondary)] disabled:opacity-40"
            >
              <PlusIcon size={16} color="currentColor" />
            </button>
          </div>

          {ligaEntries.length > 0 && (
            <div className="mt-[12px] divide-y divide-[var(--border)] border-t border-[var(--border)] pt-2">
              {ligaEntries.slice(0, 5).map((entry, idx) => (
                <div
                  key={`${entry.date}-${idx}`}
                  className="flex items-center justify-between py-2"
                >
                  <span className="text-[12px] text-[var(--text-secondary)]">
                    {formatShortSpanishDate(entry.date)}
                  </span>
                  <span className="text-[13px] tabular-nums text-[var(--text-primary)]">
                    {entry.value} {entry.value === 1 ? 'vuelta' : 'vueltas'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section D — Photo Gallery / Evolution */}
        <section className="mt-[32px] rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] p-[20px]">
          <h2 className="text-[15px] font-medium text-[var(--text-primary)]">
            Tu Evolución
          </h2>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Fotos de tu coronilla
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="mt-[16px] flex items-start justify-between gap-2">
            {PHOTO_MILESTONES.map((slot) => {
              const photoUrl = photos[slot.night];
              const isLoadingSlot = loadingPhotoSlot === slot.night;
              const isSlotUnlocked = completedCount + 1 >= slot.night;

              return (
                <div
                  key={slot.night}
                  className="flex flex-1 flex-col items-center"
                >
                  {isLoadingSlot ? (
                    <div
                      aria-label={`Cargando foto de evolución - ${slot.label}`}
                      className="photo-shimmer h-[90px] w-[90px] rounded-[12px] border border-[var(--border)]"
                    />
                  ) : photoUrl ? (
                    <button
                      type="button"
                      onPointerDown={() => {
                        didLongPressRef.current = false;
                        longPressTimerRef.current = window.setTimeout(() => {
                          didLongPressRef.current = true;
                          setRetakeMilestone(slot.night);
                        }, 500);
                      }}
                      onPointerUp={() => {
                        if (longPressTimerRef.current) {
                          window.clearTimeout(longPressTimerRef.current);
                        }
                      }}
                      onPointerCancel={() => {
                        if (longPressTimerRef.current) {
                          window.clearTimeout(longPressTimerRef.current);
                        }
                      }}
                      onClick={() => {
                        if (didLongPressRef.current) return;
                        setComparisonNight(slot.night);
                        setIsComparisonOpen(true);
                      }}
                      onContextMenu={(e) => {
                        e.preventDefault();
                        setRetakeMilestone(slot.night);
                      }}
                      className="relative h-[90px] w-[90px] overflow-hidden rounded-[12px]"
                      style={{
                        border:
                          '2px solid color-mix(in srgb, var(--accent-gold) 30%, transparent)',
                      }}
                    >
                      <img
                        src={photoUrl}
                        alt={`Foto de evolución - ${slot.label}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!isSlotUnlocked}
                      onClick={() => triggerCameraForMilestone(slot.night)}
                      aria-label={`Tomar foto ${slot.label}`}
                      className={`flex h-[90px] w-[90px] items-center justify-center rounded-[12px] border-2 border-dashed border-[var(--border)] ${
                        isSlotUnlocked
                          ? 'cursor-pointer hover:border-[var(--accent-gold)]'
                          : 'cursor-not-allowed opacity-45'
                      }`}
                    >
                      <span style={{ opacity: 0.4 }}>
                        <CameraIcon size={24} color="var(--text-secondary)" />
                      </span>
                    </button>
                  )}

                  <span className="mt-2 text-center text-[11px] text-[var(--text-secondary)]">
                    {slot.label}
                  </span>

                  {retakeMilestone === slot.night && (
                    <button
                      type="button"
                      onClick={() => triggerCameraForMilestone(slot.night)}
                      className="ghost-button mt-1.5 min-h-[36px] text-[11px] font-medium text-[var(--accent-gold)] underline"
                    >
                      Volver a tomar
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section E — Summary Stats */}
        <section
          aria-label="Resumen"
          className="mt-[32px] mb-[24px] flex items-stretch justify-between"
        >
          <motion.div
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.1 }}
            className="interactive-card mx-[4px] flex-1 rounded-[12px] border border-[var(--border)] bg-[var(--bg-card)] p-[16px] text-center"
          >
            <span className="block text-[28px] font-extralight leading-tight tabular-nums text-[var(--accent-gold)]">
              {completedCount}
            </span>
            <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
              noches
            </span>
          </motion.div>

          <motion.div
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.1 }}
            className="interactive-card mx-[4px] flex-1 rounded-[12px] border border-[var(--border)] bg-[var(--bg-card)] p-[16px] text-center"
          >
            <span className="block text-[28px] font-extralight leading-tight tabular-nums text-[var(--accent-gold)]">
              {currentLigaDisplay}
            </span>
            <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
              vueltas
            </span>
          </motion.div>

          <motion.div
            whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.1 }}
            className="interactive-card mx-[4px] flex-1 rounded-[12px] border border-[var(--border)] bg-[var(--bg-card)] p-[16px] text-center"
          >
            <span className="block text-[28px] font-extralight leading-tight tabular-nums text-[var(--accent-gold)]">
              {daysCount}
            </span>
            <span className="mt-1 block text-[11px] text-[var(--text-secondary)]">
              días
            </span>
          </motion.div>
        </section>

        {/* Re-view Completion Certificate Button */}
        {certificateEarned && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setCertShowEasterEgg(false);
                setIsCertModalOpen(true);
              }}
              className="cta-button min-h-[48px] w-full max-w-[280px] rounded-[12px] border border-[var(--accent-gold)] bg-transparent px-5 py-3 text-sm font-medium text-[var(--accent-gold)]"
            >
              Ver mi certificado
            </button>
          </div>
        )}
      </div>

      {/* Photo Comparison Overlay */}
      <PhotoComparisonModal
        isOpen={isComparisonOpen}
        photos={availablePhotos}
        initialNight={comparisonNight}
        onClose={() => setIsComparisonOpen(false)}
      />

      {/* Completion Certificate Overlay */}
      <CompletionCertificateModal
        isOpen={isCertModalOpen}
        showEasterEggInitially={certShowEasterEgg}
        onClose={() => setIsCertModalOpen(false)}
      />
    </div>
  );
}
