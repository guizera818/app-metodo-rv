import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { resetBottomNavAnimationFlag } from '../components/BottomNav';
import { ChevronRightIcon } from '../components/icons/index.jsx';
import { useToast } from '../context/ToastContext';
import { useTheme } from '../hooks/useTheme';
import {
  clearAllAppData,
  clearUserSession,
  getNotificationsEnabled,
  getReminderTime,
  getUserEmail,
  saveNotificationsEnabled,
  saveReminderTime,
  syncServiceWorkerReminder,
} from '../utils/storage';

interface PillToggleProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
}

function PillToggle({ checked, onChange, ariaLabel }: PillToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className="relative inline-flex h-[28px] w-[48px] shrink-0 cursor-pointer items-center rounded-[14px] p-[2px] transition-colors duration-200 ease-in-out"
      style={{
        backgroundColor: checked ? 'var(--accent-gold)' : 'var(--border)',
      }}
    >
      <span
        className="inline-block h-[24px] w-[24px] rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out"
        style={{
          transform: checked ? 'translateX(20px)' : 'translateX(0px)',
        }}
      />
    </button>
  );
}

const PRESET_TIMES = ['21:00', '22:00'];

export function SettingsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const prefersReducedMotion = useReducedMotion();
  const { theme, toggleTheme } = useTheme();

  const [notificationsOn, setNotificationsOn] = useState<boolean>(() =>
    getNotificationsEnabled()
  );
  const [reminderTime, setReminderTime] = useState<string>(() =>
    getReminderTime()
  );
  const [showCustomTimeInput, setShowCustomTimeInput] = useState<boolean>(() => {
    const saved = getReminderTime();
    return !PRESET_TIMES.includes(saved);
  });
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const userEmail = getUserEmail() || '';

  const applyReminderTime = (nextTime: string, notifyUser = true) => {
    setReminderTime(nextTime);
    saveReminderTime(nextTime);
    void syncServiceWorkerReminder(true, nextTime);
    if (notifyUser) {
      showToast(`Recordatorio programado a las ${nextTime}`);
    }
  };

  const handleToggleNotifications = async () => {
    if (notificationsOn) {
      saveNotificationsEnabled(false);
      setNotificationsOn(false);
      void syncServiceWorkerReminder(false, reminderTime);
      showToast('Recordatorios desactivados');
      return;
    }

    if (typeof Notification === 'undefined') {
      showToast('Activa las notificaciones en los ajustes de tu navegador');
      return;
    }

    if (Notification.permission === 'granted') {
      saveNotificationsEnabled(true);
      setNotificationsOn(true);
      void syncServiceWorkerReminder(true, reminderTime);
      showToast(`Recordatorio programado a las ${reminderTime}`);
      return;
    }

    if (Notification.permission === 'denied') {
      showToast('Activa las notificaciones en los ajustes de tu navegador');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        saveNotificationsEnabled(true);
        setNotificationsOn(true);
        void syncServiceWorkerReminder(true, reminderTime);
        showToast(`Recordatorio programado a las ${reminderTime}`);
      } else {
        saveNotificationsEnabled(false);
        setNotificationsOn(false);
        showToast('Activa las notificaciones en los ajustes de tu navegador');
      }
    } catch {
      showToast('Activa las notificaciones en los ajustes de tu navegador');
    }
  };

  const handleDeleteAllData = () => {
    void syncServiceWorkerReminder(false, reminderTime);
    clearAllAppData();
    resetBottomNavAnimationFlag();
    setIsDeleteModalOpen(false);
    navigate('/', { replace: true });
  };

  const handleLogout = () => {
    clearUserSession();
    resetBottomNavAnimationFlag();
    navigate('/', { replace: true });
  };

  return (
    <div
      className="min-h-[100dvh] bg-[var(--bg-primary)] px-[20px] pb-[96px] text-[var(--text-primary)]"
      style={{
        paddingTop: 'calc(20px + env(safe-area-inset-top, 0px))',
      }}
    >
      <div className="mx-auto max-w-2xl">
        <header>
          <h1 className="text-[22px] font-semibold text-[var(--text-primary)]">
            Ajustes
          </h1>
        </header>

        {/* Settings List Card */}
        <section className="mt-[24px] overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--bg-card)]">
          {/* 1. Modo oscuro */}
          <div className="flex min-h-[56px] items-center justify-between border-b border-[var(--border)] px-[20px] py-[14px]">
            <span className="text-[15px] text-[var(--text-primary)]">
              Modo oscuro
            </span>
            <PillToggle
              checked={theme === 'dark'}
              onChange={toggleTheme}
              ariaLabel="Modo oscuro"
            />
          </div>

          {/* 2. Notificaciones + Time Picker */}
          <div className="border-b border-[var(--border)]">
            <div className="flex min-h-[56px] items-center justify-between px-[20px] py-[14px]">
              <span className="text-[15px] text-[var(--text-primary)]">
                Notificaciones
              </span>
              <PillToggle
                checked={notificationsOn}
                onChange={handleToggleNotifications}
                ariaLabel="Notificaciones"
              />
            </div>

            <AnimatePresence initial={false}>
              {notificationsOn && (
                <motion.div
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, height: 'auto' }
                  }
                  exit={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }
                  }
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                  className="overflow-hidden px-[20px] pb-[16px]"
                >
                  <p className="text-[13px] text-[var(--text-secondary)]">
                    ¿A qué hora quieres tu recordatorio?
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    {PRESET_TIMES.map((preset) => {
                      const active = reminderTime === preset && !showCustomTimeInput;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setShowCustomTimeInput(false);
                            applyReminderTime(preset);
                          }}
                          className={`min-h-[36px] rounded-[20px] px-4 py-1.5 text-[13px] font-medium transition-colors ${
                            active
                              ? 'bg-[var(--accent-gold)] text-white'
                              : 'border border-[var(--border)] bg-[var(--bg-primary)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {preset}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setShowCustomTimeInput((prev) => !prev)}
                      className={`ghost-button min-h-[36px] px-2.5 text-[13px] font-medium ${
                        showCustomTimeInput
                          ? 'text-[var(--accent-gold)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      Otra hora
                    </button>
                  </div>

                  {showCustomTimeInput && (
                    <div className="mt-3 flex items-center gap-3">
                      <input
                        type="time"
                        value={reminderTime}
                        aria-label="Hora personalizada de recordatorio"
                        onChange={(e) => {
                          if (e.target.value) {
                            applyReminderTime(e.target.value);
                          }
                        }}
                        className="min-h-[44px] rounded-[10px] border border-[var(--border)] bg-[var(--bg-primary)] px-3 py-1.5 text-[14px] tabular-nums text-[var(--text-primary)]"
                      />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 3. Sobre el programa */}
          <button
            type="button"
            onClick={() => navigate('/settings/about')}
            className="ghost-button flex min-h-[56px] w-full items-center justify-between border-b border-[var(--border)] px-[20px] py-[14px] text-left"
          >
            <span className="text-[15px] text-[var(--text-primary)]">
              Sobre el programa
            </span>
            <ChevronRightIcon size={18} color="var(--text-secondary)" />
          </button>

          {/* 4. Borrar mis datos */}
          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="ghost-button flex min-h-[56px] w-full items-center justify-between border-b border-[var(--border)] px-[20px] py-[14px] text-left"
          >
            <span className="text-[15px] text-[#C0392B] dark:text-[#E74C3C]">
              Borrar mis datos
            </span>
          </button>

          {/* 5. Cerrar sesión */}
          <button
            type="button"
            onClick={handleLogout}
            className="ghost-button flex min-h-[56px] w-full items-center justify-between px-[20px] py-[14px] text-left"
          >
            <span className="text-[15px] text-[var(--text-primary)]">
              Cerrar sesión
            </span>
            <ChevronRightIcon size={18} color="var(--text-secondary)" />
          </button>
        </section>

        {/* Account info 32px below */}
        <p className="mt-[32px] text-center text-[12px] text-[var(--text-secondary)]">
          Sesión iniciada como {userEmail}
        </p>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {isDeleteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            onClick={() => setIsDeleteModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5 backdrop-blur-[6px]"
          >
            <motion.div
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[340px] rounded-[16px] bg-[var(--bg-card)] p-6 shadow-2xl"
            >
              <h2 className="text-[18px] font-semibold text-[var(--text-primary)]">
                ¿Estás segura?
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                Se borrará tu progreso, fotos y todos tus datos guardados. Esta acción no se puede deshacer.
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDeleteModalOpen(false)}
                  className="ghost-button min-h-[44px] px-4 py-2 text-sm font-medium text-[var(--text-secondary)]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAllData}
                  className="cta-button min-h-[44px] rounded-[10px] bg-[#C0392B] px-5 py-2 text-sm font-semibold text-white dark:bg-[#E74C3C]"
                >
                  Borrar todo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
