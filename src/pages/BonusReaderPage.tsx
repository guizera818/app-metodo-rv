import { Link, useNavigate, useParams } from 'react-router-dom';
import { LockIcon } from '../components/icons/index.jsx';
import { PdfReader } from '../components/PdfReader';
import { PROGRAM_BONUSES } from '../data/programData';
import { getCompletedNightsCount } from '../utils/storage';
import { AudioPlayerPage } from './AudioPlayerPage';

const BONUS_FILENAME_MAP: Record<string, string> = {
  b1: 'bonus-01.pdf',
  b2: 'bonus-02.pdf',
  b3: 'bonus-03.pdf',
  b4: 'bonus-04.pdf',
  b5: 'bonus-05.pdf',
};

export function BonusReaderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const bonus = PROGRAM_BONUSES.find((b) => b.id === id);
  const completedNightsCount = getCompletedNightsCount();
  const isLocked =
    Boolean(bonus?.locked) &&
    typeof bonus?.unlockAfterNight === 'number' &&
    completedNightsCount < bonus.unlockAfterNight;

  if (!bonus) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-primary)] px-6 text-center">
        <p className="text-lg font-medium text-[var(--text-primary)]">
          No encontramos este regalo.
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
          {bonus.title}
        </h1>
        <p className="mt-2 max-w-xs text-sm text-[var(--text-secondary)]">
          Disponible después de la Noche {bonus.unlockAfterNight}.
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

  if (bonus.type === 'audio' || bonus.id === 'b1') {
    return <AudioPlayerPage />;
  }

  const filename = BONUS_FILENAME_MAP[bonus.id] || 'bonus-02.pdf';

  return (
    <PdfReader
      itemId={bonus.id}
      itemType="bonus"
      title={bonus.title}
      filename={filename}
    />
  );
}
