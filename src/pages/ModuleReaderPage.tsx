import { Link, useNavigate, useParams } from 'react-router-dom';
import { LockIcon } from '../components/icons/index.jsx';
import { PdfReader } from '../components/PdfReader';
import { PROGRAM_MODULES } from '../data/programData';
import { getCompletedNightsCount } from '../utils/storage';

export function ModuleReaderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const numericId = Number(id);
  const currentModule = PROGRAM_MODULES.find((m) => m.id === numericId);
  const completedNightsCount = getCompletedNightsCount();
  const isLocked =
    Boolean(currentModule?.locked) &&
    typeof currentModule?.unlockAfterNight === 'number' &&
    completedNightsCount < currentModule.unlockAfterNight;

  if (!currentModule) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-primary)] px-6 text-center">
        <p className="text-lg font-medium text-[var(--text-primary)]">
          No encontramos este módulo.
        </p>
        <Link
          to="/home"
          className="mt-4 text-sm font-medium text-[var(--accent-gold)] underline"
        >
          Volver al inicio
        </Link>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-primary)] px-6 text-center">
        <LockIcon size={28} color="var(--text-secondary)" />
        <h1 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
          Módulo {currentModule.number} bloqueado
        </h1>
        <p className="mt-2 max-w-xs text-sm text-[var(--text-secondary)]">
          Disponible después de la Noche {currentModule.unlockAfterNight}.
        </p>
        <button
          type="button"
          onClick={() => navigate('/home')}
          className="mt-6 rounded-[12px] bg-[var(--accent-gold)] px-5 py-3 text-xs font-semibold uppercase tracking-wide text-white"
        >
          Volver al inicio
        </button>
      </div>
    );
  }

  const filename = `modulo-${currentModule.number}.pdf`;

  return (
    <PdfReader
      itemId={String(currentModule.id)}
      itemType="module"
      title={currentModule.title}
      filename={filename}
    />
  );
}
