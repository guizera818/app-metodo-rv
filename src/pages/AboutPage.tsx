import { useNavigate } from 'react-router-dom';
import { ChevronLeftIcon } from '../components/icons/index.jsx';

export function AboutPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-primary)] text-[var(--text-primary)]">
      {/* Top Bar */}
      <header
        className="flex h-[52px] items-center px-3"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <button
          type="button"
          onClick={() => navigate('/settings')}
          aria-label="Volver a Ajustes"
          className="flex min-h-[44px] min-w-[44px] items-center justify-start"
        >
          <ChevronLeftIcon size={20} color="var(--text-primary)" />
        </button>
      </header>

      <main className="mx-auto max-w-2xl px-[20px] pt-6 pb-12">
        <h1 className="text-[22px] font-semibold text-[var(--text-primary)]">
          Ritual del Aceite Asiático
        </h1>

        <div className="mt-6 space-y-4 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          <p>
            Un programa de cuidado capilar natural basado en tradiciones asiáticas.
          </p>
          <p>Creado por la Doctora Mariana Tanaka.</p>
          <p>Versión 1.0.0</p>
          <p>
            Soporte:{' '}
            <a
              href="mailto:soporte@ritualasiatico.com"
              className="text-[var(--accent-gold)] underline"
            >
              soporte@ritualasiatico.com
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
