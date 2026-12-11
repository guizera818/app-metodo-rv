import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useToast } from '../context/ToastContext';
import {
  extractFirstName,
  getFirstLoginDate,
  getStoredTheme,
  getUserEmail,
  setBachanEasterEggShown,
  setCertificateEarned,
} from '../utils/storage';

interface CompletionCertificateModalProps {
  isOpen: boolean;
  showEasterEggInitially: boolean;
  onClose: () => void;
}

function formatSpanishDate(dateInput: Date | string): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString('es-ES');
  }
}

export function CompletionCertificateModal({
  isOpen,
  showEasterEggInitially,
  onClose,
}: CompletionCertificateModalProps) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'quote' | 'certificate'>(() =>
    showEasterEggInitially ? 'quote' : 'certificate'
  );
  const [isSavingImage, setIsSavingImage] = useState(false);

  const firstName = extractFirstName(getUserEmail());
  const startDateLabel = formatSpanishDate(getFirstLoginDate());
  const endDateLabel = formatSpanishDate(new Date());

  useEffect(() => {
    if (!isOpen) return;
    setCertificateEarned(true);

    if (showEasterEggInitially) {
      setPhase('quote');
      setBachanEasterEggShown(true);
      // 1s fade in + 4s hold = 5000ms before fading out (1s) and showing certificate
      const timer = window.setTimeout(() => {
        setPhase('certificate');
      }, 5000);
      return () => window.clearTimeout(timer);
    } else {
      setPhase('certificate');
    }
  }, [isOpen, showEasterEggInitially]);

  const handleSaveAsImage = async () => {
    if (isSavingImage) return;
    setIsSavingImage(true);
    try {
      const isDark = getStoredTheme() === 'dark';
      const bgCard = isDark ? '#1A1A1A' : '#FFFFFF';
      const textPrimary = isDark ? '#E8E4DF' : '#1A1A1A';
      const textSecondary = isDark ? '#8A8580' : '#6B6B6B';
      const accentGold = isDark ? '#D4A843' : '#B8860B';
      const accentGoldHalf = isDark ? 'rgba(212, 168, 67, 0.5)' : 'rgba(184, 134, 11, 0.5)';

      const canvas = document.createElement('canvas');
      const width = 1020;
      const height = 840;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = bgCard;
      ctx.fillRect(0, 0, width, height);

      // Outer border (1px scaled -> 3px)
      ctx.strokeStyle = accentGold;
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, width - 48, height - 48);

      // Inner border (4px gap scaled -> 12px gap)
      ctx.strokeStyle = accentGoldHalf;
      ctx.lineWidth = 2;
      ctx.strokeRect(38, 38, width - 76, height - 76);

      ctx.textAlign = 'center';

      // "CERTIFICADO"
      ctx.fillStyle = accentGold;
      ctx.font = '700 24px Inter, sans-serif';
      ctx.fillText('C E R T I F I C A D O', width / 2, 150);

      // "Las 12 Noches"
      ctx.fillStyle = textPrimary;
      ctx.font = '300 58px Inter, sans-serif';
      ctx.fillText('Las 12 Noches', width / 2, 235);

      // Thin gold divider line
      ctx.strokeStyle = accentGold;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 55, 290);
      ctx.lineTo(width / 2 + 55, 290);
      ctx.stroke();

      // Name (italic)
      ctx.fillStyle = textPrimary;
      ctx.font = 'italic 500 46px Inter, sans-serif';
      ctx.fillText(firstName, width / 2, 380);

      // Subtitle
      ctx.fillStyle = textSecondary;
      ctx.font = '400 30px Inter, sans-serif';
      ctx.fillText('completó el Ritual de la Raíz Viva', width / 2, 435);

      // Dates
      ctx.fillStyle = textSecondary;
      ctx.font = '400 26px Inter, sans-serif';
      ctx.fillText(`Del ${startDateLabel} al ${endDateLabel}`, width / 2, 520);

      // Seal circle "RT"
      const sealY = 655;
      ctx.strokeStyle = accentGold;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(width / 2, sealY, 64, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = accentGold;
      ctx.font = '700 34px Inter, sans-serif';
      ctx.fillText('RT', width / 2, sealY + 12);

      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (!blob) return;

      const file = new File([blob], 'certificado-12-noches.png', {
        type: 'image/png',
      });

      if (
        typeof navigator !== 'undefined' &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: 'Certificado — Las 12 Noches',
          });
          showToast('Certificado guardado');
          return;
        } catch {
          // Fall back to direct download if user cancels or share fails
        }
      }

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'certificado-12-noches.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Certificado guardado');
    } finally {
      setIsSavingImage(false);
    }
  };

  const handleGoHome = () => {
    onClose();
    navigate('/home');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 py-8"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-primary) 98%, transparent)',
          }}
        >
          <AnimatePresence mode="wait">
            {phase === 'quote' ? (
              <motion.div
                key="easter-egg-quote"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: prefersReducedMotion ? 0 : 1 },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: prefersReducedMotion ? 0 : 1 },
                }}
                className="flex max-w-[300px] flex-col items-center text-center"
              >
                <p className="text-[16px] italic leading-[1.7] text-[var(--text-primary)]">
                  “Mi nieta me dijo que llegaría el día en que mujeres de todo el mundo contarían ichi, ni, san. Hoy eres una de ellas.”
                </p>
                <span className="mt-[16px] text-[13px] font-medium text-[var(--accent-gold)]">
                  — Bachan Haruko
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="certificate-card"
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  transition: { duration: prefersReducedMotion ? 0 : 1 },
                }}
                exit={{ opacity: 0 }}
                className="flex w-full max-w-[340px] flex-col items-center"
              >
                {/* Double-bordered Certificate Card */}
                <div
                  className="w-full rounded-[4px] border border-[var(--accent-gold)] bg-[var(--bg-card)] p-[4px] shadow-xl"
                >
                  <div
                    className="flex w-full flex-col items-center rounded-[2px] p-[32px] text-center"
                    style={{
                      border:
                        '1px solid color-mix(in srgb, var(--accent-gold) 50%, transparent)',
                    }}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--accent-gold)]">
                      CERTIFICADO
                    </span>

                    <h2 className="mt-[8px] text-[22px] font-light text-[var(--text-primary)]">
                      Las 12 Noches
                    </h2>

                    <div
                      aria-hidden="true"
                      className="my-[16px] h-[1px] w-[40px] bg-[var(--accent-gold)]"
                    />

                    <p className="text-[18px] font-medium italic text-[var(--text-primary)]">
                      {firstName}
                    </p>

                    <p className="mt-[4px] text-[13px] text-[var(--text-secondary)]">
                      completó el Ritual de la Raíz Viva
                    </p>

                    <p className="mt-[16px] text-[12px] text-[var(--text-secondary)]">
                      Del {startDateLabel} al {endDateLabel}
                    </p>

                    <div className="mt-[20px] flex h-[48px] w-[48px] items-center justify-center rounded-full border-2 border-[var(--accent-gold)]">
                      <span className="text-[14px] font-bold text-[var(--accent-gold)]">
                        RT
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions below card */}
                <button
                  type="button"
                  onClick={handleSaveAsImage}
                  disabled={isSavingImage}
                  className="mt-[16px] min-h-[44px] px-4 py-2 text-[14px] font-medium text-[var(--accent-gold)] hover:brightness-110"
                >
                  {isSavingImage ? 'Generando imagen...' : 'Guardar como imagen'}
                </button>

                <button
                  type="button"
                  onClick={handleGoHome}
                  className="mt-[12px] min-h-[44px] px-4 py-2 text-[14px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Volver al inicio
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
