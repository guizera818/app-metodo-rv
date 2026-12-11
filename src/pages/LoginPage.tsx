import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { InstallAppModal } from '../components/InstallAppModal';
import { setUserEmail } from '../utils/storage';

function isValidEmailFormat(value: string): boolean {
  const trimmed = value.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0 || atIndex >= trimmed.length - 1) {
    return false;
  }
  const beforeAt = trimmed.slice(0, atIndex).trim();
  const afterAt = trimmed.slice(atIndex + 1).trim();
  return beforeAt.length >= 1 && afterAt.length >= 1;
}

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [shakeCount, setShakeCount] = useState(0);
  const [isInstallOpen, setIsInstallOpen] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmailFormat(email)) {
      setShakeCount((prev) => prev + 1);
      return;
    }
    setUserEmail(email);
    navigate('/verify', { replace: true });
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center bg-[var(--bg-primary)] px-6 py-12">
      <div className="w-full max-w-[360px]">
        {/* Top: Product logo area */}
        <header className="flex flex-col items-center text-center">
          <h1 className="flex flex-col items-center text-[var(--accent-gold)]">
            <span className="text-[13px] font-light uppercase tracking-[0.28em]">
              Ritual
            </span>
            <span className="mt-0.5 text-[15px] font-light italic tracking-wide">
              del Aceite
            </span>
            <span className="mt-1 text-[28px] font-bold uppercase tracking-[0.14em] leading-tight">
              Asiático
            </span>
          </h1>
          <div
            aria-hidden="true"
            className="mt-4 h-[1px] w-[60px]"
            style={{
              backgroundColor: 'var(--accent-gold)',
              opacity: 0.3,
            }}
          />
        </header>

        {/* Middle: Email form */}
        <form onSubmit={handleSubmit} noValidate className="mt-12">
          <motion.div
            key={shakeCount}
            animate={
              shakeCount > 0
                ? { x: [0, -4, 4, -4, 4, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.4, ease: 'easeInOut' }}
          >
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-label="Tu correo electrónico"
              placeholder="Tu correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border-0 border-b border-[var(--border)] bg-transparent py-[12px] text-[16px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-gold)] focus:outline-none"
            />
          </motion.div>

          <button
            type="submit"
            className="cta-button mt-7 w-full rounded-[12px] bg-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-white"
          >
            Entrar a mi programa
          </button>

          <p className="mt-4 text-center text-[13px] leading-relaxed text-[var(--text-secondary)]">
            ¿Primera vez? Usa el mismo correo que usaste en tu compra
          </p>
        </form>
      </div>

      {/* Bottom fixed "Instalar App" button */}
      <div className="fixed bottom-0 left-0 right-0 flex justify-center pb-[32px]">
        <button
          type="button"
          onClick={() => setIsInstallOpen(true)}
          className="flex min-h-[44px] items-center justify-center gap-2 bg-transparent border-0 px-4 text-[14px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 11 5 5 5-5" />
            <path d="M5 20h14" />
          </svg>
          <span>Instalar App</span>
        </button>
      </div>

      <InstallAppModal
        isOpen={isInstallOpen}
        onClose={() => setIsInstallOpen(false)}
      />
    </div>
  );
}
