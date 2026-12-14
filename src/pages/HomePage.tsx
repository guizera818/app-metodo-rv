import { TouchEvent as ReactTouchEvent, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckIcon,
  ClipboardIcon,
  ClockIcon,
  DropletIcon,
  FlaskIcon,
  HeadphonesIcon,
  LockIcon,
  MessageCircleIcon,
  ScissorsIcon,
  SettingsIcon,
} from '../components/icons/index.jsx';
import { MiniAudioPlayer } from '../components/MiniAudioPlayer';
import {
  BonusIconName,
  PROGRAM_BONUSES,
  PROGRAM_MODULES,
} from '../data/programData';
import { PROTOCOLO_CARDS } from '../data/protocoloData';
import {
  advanceDailyBachanQuote,
  getDailyBachanQuote,
} from '../data/quotes';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  extractFirstName,
  getCompletedNightsCount,
  getDisplayNightNumber,
  getReadBonuses,
  getReadModules,
  getReadProtocolos,
  getUserEmail,
  markBonusRead,
  markModuleRead,
  markProtocoloRead,
} from '../utils/storage';

function renderBonusIcon(name: BonusIconName) {
  switch (name) {
    case 'headphones':
      return <HeadphonesIcon size={20} color="var(--accent-gold)" />;
    case 'droplet':
      return <DropletIcon size={20} color="var(--accent-gold)" />;
    case 'scissors':
      return <ScissorsIcon size={20} color="var(--accent-gold)" />;
    case 'clipboard':
      return <ClipboardIcon size={20} color="var(--accent-gold)" />;
    case 'message-circle':
      return <MessageCircleIcon size={20} color="var(--accent-gold)" />;
  }
}

export function HomePage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const isOnline = useOnlineStatus();

  const firstName = extractFirstName(getUserEmail());
  const [completedNightsCount] = useState(() => getCompletedNightsCount());
  const displayNight = getDisplayNightNumber();
  const [readModules, setReadModules] = useState<string[]>(() =>
    getReadModules()
  );
  const [readBonuses, setReadBonuses] = useState<string[]>(() =>
    getReadBonuses()
  );
  const [readProtocolos, setReadProtocolos] = useState<string[]>(() =>
    getReadProtocolos()
  );
  const [isTimerSheetOpen, setIsTimerSheetOpen] = useState(false);

  // Daily quote & pull-to-refresh state
  const [dailyQuote, setDailyQuote] = useState<string>(() =>
    getDailyBachanQuote()
  );
  const [isQuoteFading, setIsQuoteFading] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const pullStartYRef = useRef<number | null>(null);
  const isPullingRef = useRef(false);

  const handleOpenModule = (moduleId: number, hasTimer?: boolean) => {
    if (hasTimer) {
      setIsTimerSheetOpen(true);
      return;
    }
    const next = markModuleRead(moduleId);
    setReadModules(next);
    navigate(`/module/${moduleId}`);
  };

  const handleReadModule3 = () => {
    setIsTimerSheetOpen(false);
    const next = markModuleRead(3);
    setReadModules(next);
    navigate('/module/3');
  };

  const handleStartTimerFromSheet = () => {
    setIsTimerSheetOpen(false);
    navigate('/timer');
  };

  const handleOpenBonus = (bonusId: string) => {
    const next = markBonusRead(bonusId);
    setReadBonuses(next);
    navigate(`/bonus/${bonusId}`);
  };

  const handleOpenProtocolo = (cardId: string) => {
    const next = markProtocoloRead(cardId);
    setReadProtocolos(next);
    navigate(`/protocolo/${cardId}`);
  };

  // Pull-to-refresh & overscroll handling at top of viewport
  const handleTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (isRefreshing) return;
    if (window.scrollY <= 0 && e.touches.length === 1) {
      pullStartYRef.current = e.touches[0].clientY;
      isPullingRef.current = true;
    } else {
      pullStartYRef.current = null;
      isPullingRef.current = false;
    }
  };

  const handleTouchMove = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (!isPullingRef.current || pullStartYRef.current === null || isRefreshing) {
      return;
    }
    const delta = e.touches[0].clientY - pullStartYRef.current;
    if (delta > 0 && window.scrollY <= 0) {
      const damped = Math.min(120, delta * 0.45);
      setPullDistance(damped);
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (!isPullingRef.current) return;
    isPullingRef.current = false;
    pullStartYRef.current = null;

    if (pullDistance >= 60 && !isRefreshing) {
      setIsRefreshing(true);
      setPullDistance(44);
      setIsQuoteFading(true);
      window.setTimeout(() => {
        const nextQuote = advanceDailyBachanQuote();
        setDailyQuote(nextQuote);
        setIsQuoteFading(false);
        window.setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
        }, 250);
      }, 150);
    } else {
      setPullDistance(0);
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="min-h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)]"
    >
      {/* Section A — Sticky Header */}
      <header
        className="sticky top-0 z-20 backdrop-blur-[12px]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 80%, transparent)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div className="mx-auto flex h-[56px] max-w-2xl items-center justify-between px-[20px]">
          <h1 className="text-[20px] font-semibold text-[var(--text-primary)]">
            Hola, {firstName}
          </h1>

          <div className="flex items-center gap-2">
            <span className="text-[13px] tabular-nums text-[var(--text-secondary)]">
              Noche {displayNight} de 12
            </span>
            <button
              type="button"
              onClick={() => navigate('/settings')}
              aria-label="Ajustes"
              className="ghost-button relative flex h-[44px] w-[44px] -mr-2 items-center justify-center rounded-full"
            >
              <SettingsIcon size={18} color="var(--text-secondary)" />
              {!isOnline && (
                <span
                  aria-label="Sin conexión"
                  className="absolute top-[10px] right-[10px] h-[6px] w-[6px] rounded-full bg-[#E67E22]"
                />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Scrollable Body */}
      <main className="mx-auto max-w-2xl px-[20px] pt-[8px] pb-[124px]">
        {/* Pull-to-refresh subtle gold spinner */}
        <motion.div
          aria-hidden="true"
          animate={{
            height: pullDistance > 0 || isRefreshing ? Math.min(40, Math.max(24, pullDistance * 0.4)) : 0,
            opacity: pullDistance > 12 || isRefreshing ? 1 : 0,
          }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 320, damping: 28 }
          }
          className="flex items-center justify-center overflow-hidden"
        >
          <div
            className="h-[20px] w-[20px] rounded-full border-2 border-[var(--accent-gold)] border-t-transparent"
            style={{
              animation: isRefreshing ? 'spin 0.8s linear infinite' : undefined,
              transform: !isRefreshing ? `rotate(${pullDistance * 3}deg)` : undefined,
            }}
          />
        </motion.div>

        {/* Section B — Bachan Quote Card (with subtle overscroll stretch at 30% rate) */}
        <motion.section
          aria-label="Frase del día"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{
            opacity: 1,
            y: prefersReducedMotion ? 0 : pullDistance * 0.3,
          }}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : {
                  opacity: { duration: 0.4, ease: 'easeOut' },
                  y: { type: 'spring', stiffness: 300, damping: 26 },
                  scale: { duration: 0.1 },
                }
          }
          className="interactive-card relative flex overflow-hidden rounded-[16px]"
          style={{
            background:
              'linear-gradient(90deg, var(--bg-card) 0%, var(--bg-card) 45%, color-mix(in srgb, var(--accent-gold) 5%, var(--bg-card)) 100%)',
          }}
        >
          <div
            aria-hidden="true"
            className="w-[3px] shrink-0 bg-[var(--accent-gold)]"
          />

          <motion.div
            animate={{ opacity: isQuoteFading ? 0 : 1 }}
            transition={{ duration: isQuoteFading ? 0.15 : 0.3, ease: 'easeOut' }}
            className="py-[16px] pr-[16px] pl-[20px]"
          >
            <p className="text-[15px] font-normal italic leading-[1.6] text-[var(--text-primary)]">
              “{dailyQuote}”
            </p>
            <p className="mt-[8px] text-[12px] font-medium uppercase tracking-wide text-[var(--text-secondary)]">
              — Bachan Haruko
            </p>
          </motion.div>
        </motion.section>

        {/* Section C — "Tu Programa" Header */}
        <motion.h2
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.3, delay: 0.1 }}
          className="mt-[32px] mb-[16px] text-[17px] font-semibold uppercase tracking-wide text-[var(--text-primary)]"
        >
          Tu Programa
        </motion.h2>

        {/* Section D — Module Cards (5 cards) */}
        <section aria-label="Módulos del programa">
          {PROGRAM_MODULES.map((mod, index) => {
            const isLocked =
              Boolean(mod.locked) &&
              typeof mod.unlockAfterNight === 'number' &&
              completedNightsCount < mod.unlockAfterNight;
            const isRead = readModules.includes(String(mod.id));

            const cardContent = (
              <div className="flex w-full items-center">
                <span className="w-[48px] shrink-0 text-[28px] font-extralight leading-none tabular-nums text-[var(--accent-gold)]">
                  {mod.number}
                </span>

                <div className="min-w-0 flex-1 pr-3 text-left">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-medium text-[var(--text-primary)]">
                      {mod.title}
                    </span>
                    {mod.hasTimer && !isLocked && (
                      <span className="inline-flex items-center rounded-[20px] bg-[var(--accent-gold)] px-[8px] py-[2px] text-[10px] font-semibold uppercase tracking-wide text-white">
                        TIMER
                      </span>
                    )}
                  </div>

                  {mod.subtitle && (
                    <p className="mt-0.5 text-[13px] font-normal text-[var(--text-secondary)]">
                      {mod.subtitle}
                    </p>
                  )}

                  {isLocked && mod.unlockAfterNight && (
                    <p className="mt-0.5 text-[11px] italic text-[var(--text-secondary)]">
                      Disponible después de la Noche {mod.unlockAfterNight}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center justify-center">
                  {isLocked ? (
                    <span style={{ opacity: 0.4 }}>
                      <LockIcon size={16} color="var(--text-secondary)" />
                    </span>
                  ) : isRead ? (
                    <span style={{ opacity: 0.7 }}>
                      <CheckIcon size={16} color="var(--success)" />
                    </span>
                  ) : (
                    <span
                      aria-label="Nuevo"
                      className="h-[8px] w-[8px] rounded-full bg-[var(--accent-gold)]"
                    />
                  )}
                </div>
              </div>
            );

            if (isLocked) {
              return (
                <motion.div
                  key={mod.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 0.6, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          duration: 0.4,
                          ease: 'easeOut',
                          delay: 0.1 + index * 0.05,
                        }
                  }
                  aria-disabled="true"
                  className="mb-[10px] w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] p-[18px]"
                >
                  {cardContent}
                </motion.div>
              );
            }

            return (
              <motion.button
                key={mod.id}
                type="button"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        opacity: {
                          duration: 0.4,
                          ease: 'easeOut',
                          delay: 0.1 + index * 0.05,
                        },
                        y: {
                          duration: 0.4,
                          ease: 'easeOut',
                          delay: 0.1 + index * 0.05,
                        },
                        scale: { duration: 0.1, ease: 'easeOut' },
                      }
                }
                onClick={() => handleOpenModule(mod.id, mod.hasTimer)}
                className="interactive-card mb-[10px] flex min-h-[44px] w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] p-[18px] text-left"
              >
                {cardContent}
              </motion.button>
            );
          })}
        </section>

        {/* Section E — "Regalos Exclusivos" Header */}
        <motion.h2
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.3, delay: 0.35 }}
          className="mt-[36px] mb-[16px] text-[17px] font-semibold uppercase tracking-wide text-[var(--text-primary)]"
        >
          Regalos Exclusivos
        </motion.h2>

        {/* Section F — Bonus Cards (5 cards) */}
        <section aria-label="Regalos exclusivos" className="pt-1">
          {PROGRAM_BONUSES.map((bonus, index) => {
            const isLocked =
              bonus.locked &&
              typeof bonus.unlockAfterNight === 'number' &&
              completedNightsCount < bonus.unlockAfterNight;
            const isRead = readBonuses.includes(bonus.id);

            const bonusInner = (
              <>
                <span className="absolute -top-[9px] left-[16px] rounded-[4px] bg-[var(--accent-gold)] px-[6px] py-[2px] text-[9px] font-bold uppercase tracking-widest text-white">
                  REGALO
                </span>

                <div className="flex w-full items-center">
                  <div
                    className="mr-[14px] flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full"
                    style={{
                      backgroundColor:
                        'color-mix(in srgb, var(--accent-gold) 10%, transparent)',
                    }}
                  >
                    {renderBonusIcon(bonus.icon)}
                  </div>

                  <div className="min-w-0 flex-1 pr-3 text-left">
                    <span className="block text-[15px] font-medium text-[var(--text-primary)]">
                      {bonus.title}
                    </span>
                    {isLocked && bonus.unlockAfterNight && (
                      <p className="mt-0.5 text-[11px] italic text-[var(--text-secondary)]">
                        Disponible después de la Noche {bonus.unlockAfterNight}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center justify-center">
                    {isLocked ? (
                      <span style={{ opacity: 0.4 }}>
                        <LockIcon size={16} color="var(--text-secondary)" />
                      </span>
                    ) : isRead ? (
                      <span style={{ opacity: 0.7 }}>
                        <CheckIcon size={16} color="var(--success)" />
                      </span>
                    ) : (
                      <span
                        aria-label="Nuevo"
                        className="h-[8px] w-[8px] rounded-full bg-[var(--accent-gold)]"
                      />
                    )}
                  </div>
                </div>
              </>
            );

            if (isLocked) {
              return (
                <motion.div
                  key={bonus.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 0.6, y: 0 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          duration: 0.4,
                          ease: 'easeOut',
                          delay: 0.35 + index * 0.05,
                        }
                  }
                  aria-disabled="true"
                  className="relative mb-[14px] w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] p-[18px]"
                >
                  {bonusInner}
                </motion.div>
              );
            }

            return (
              <motion.button
                key={bonus.id}
                type="button"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        opacity: {
                          duration: 0.4,
                          ease: 'easeOut',
                          delay: 0.35 + index * 0.05,
                        },
                        y: {
                          duration: 0.4,
                          ease: 'easeOut',
                          delay: 0.35 + index * 0.05,
                        },
                        scale: { duration: 0.1, ease: 'easeOut' },
                      }
                }
                onClick={() => handleOpenBonus(bonus.id)}
                className="interactive-card relative mb-[14px] flex min-h-[44px] w-full rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)] p-[18px] text-left"
              >
                {bonusInner}
              </motion.button>
            );
          })}
        </section>

        {/* Section G — Protocolo Avanzado */}
        <div className="mt-[40px] mb-[16px] flex items-center gap-3" aria-hidden="true">
          <div className="h-px flex-1 bg-[#D4A843]/40" />
          <svg width="12" height="12" viewBox="0 0 12 12" fill="#D4A843">
            <rect x="6" y="0" width="8.49" height="8.49" rx="1" transform="rotate(45 6 0)" />
          </svg>
          <div className="h-px flex-1 bg-[#D4A843]/40" />
        </div>
        <p className="mb-[20px] text-center text-[10px] font-semibold uppercase tracking-[2px] text-[#8A8580]">
          Contenido Avanzado
        </p>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.4, ease: 'easeOut', delay: 0.4 }}
          className="rounded-[12px] bg-[#0D0D0D] px-[20px] py-[24px]"
        >
          <h2 className="text-[22px] font-bold text-white">Protocolo Avanzado</h2>
          <p className="mt-1 text-[14px] italic text-[#8A8580]">
            El paso extra que acelera tus resultados
          </p>
          <div className="mt-3 h-[2px] w-[40px] bg-[#D4A843]" />
        </motion.div>

        <section aria-label="Protocolo Avanzado" className="mt-[12px] space-y-[8px]">
          {PROTOCOLO_CARDS.map((card, index) => {
            const isRead = readProtocolos.includes(card.id);
            return (
              <motion.button
                key={card.id}
                type="button"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        opacity: { duration: 0.4, ease: 'easeOut', delay: 0.45 + index * 0.05 },
                        y: { duration: 0.4, ease: 'easeOut', delay: 0.45 + index * 0.05 },
                        scale: { duration: 0.1, ease: 'easeOut' },
                      }
                }
                onClick={() => handleOpenProtocolo(card.id)}
                className="flex min-h-[44px] w-full items-center rounded-[10px] border border-[#E8E0D8] bg-white p-[16px_20px] text-left dark:border-[var(--border)] dark:bg-[var(--bg-card)]"
                style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}
              >
                <span className="mr-[12px] text-[24px]" aria-hidden="true">{card.emoji}</span>
                <span className="flex-1 text-[15px] font-semibold text-[#0D0D0D] dark:text-[var(--text-primary)]">
                  {card.title}
                </span>
                {isRead ? (
                  <span style={{ opacity: 0.7 }}>
                    <CheckIcon size={16} color="var(--success)" />
                  </span>
                ) : (
                  <svg
                    width="12" height="12" viewBox="0 0 24 24" fill="none"
                    stroke="#8A8580" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                )}
              </motion.button>
            );
          })}
        </section>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.4, delay: 0.7 }}
          className="mt-[16px] rounded-[10px] bg-[#F5EDE0] px-[20px] py-[20px] text-center dark:bg-[#1a1708]"
        >
          <p className="text-[13px] italic leading-[1.6] text-[#8A8580]">
            Este protocolo es parte de las investigaciones originales de la Doctora Mariana Tanaka en su clínica de Tokio. Fue creado para complementar El Ritual del Aceite Asiático y acelerar tus resultados.
          </p>
        </motion.div>

        {/* Section H — Footer spacer (32px) */}
        <div className="h-[32px]" aria-hidden="true" />
      </main>

      {/* Mini Floating Player when Audio plays in background */}
      <MiniAudioPlayer />

      {/* Module 03 Bottom Sheet: "¿Qué quieres hacer?" */}
      <AnimatePresence>
        {isTimerSheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
              onClick={() => setIsTimerSheetOpen(false)}
              className="fixed inset-0 z-40 bg-black/40"
            />
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
              animate={prefersReducedMotion ? { opacity: 1 } : { y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { y: '100%' }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: 'easeOut' }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 300 }}
              dragElastic={0.15}
              onDragEnd={(_e, info) => {
                if (info.offset.y > 80 || info.velocity.y > 300) {
                  setIsTimerSheetOpen(false);
                }
              }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-[20px] bg-[var(--bg-card)] px-5 pb-8 shadow-2xl"
              style={{ paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))' }}
            >
              <div className="flex justify-center pt-[8px] pb-4">
                <div className="h-[4px] w-[40px] rounded-full bg-[var(--border)]" />
              </div>

              <h3 className="text-center text-base font-semibold text-[var(--text-primary)]">
                ¿Qué quieres hacer?
              </h3>

              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={handleStartTimerFromSheet}
                  className="cta-button flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[12px] bg-[var(--accent-gold)] px-4 py-3 text-sm font-semibold uppercase tracking-wide text-white"
                >
                  <ClockIcon size={18} color="#FFFFFF" />
                  <span>Iniciar el timer del ritual</span>
                </button>

                <button
                  type="button"
                  onClick={handleReadModule3}
                  className="ghost-button flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-[12px] border border-[var(--border)] bg-[var(--bg-primary)] px-4 py-3 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-gold)]"
                >
                  <FlaskIcon size={18} color="var(--accent-gold)" />
                  <span>Leer el módulo</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
