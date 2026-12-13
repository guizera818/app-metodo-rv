import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeftIcon, DownloadIcon, LockIcon } from '../components/icons/index.jsx';
import { PdfReader } from '../components/PdfReader';
import { PROGRAM_MODULES } from '../data/programData';
import { getCompletedNightsCount, markModuleRead } from '../utils/storage';

function PrintableModulePage({ module }: { module: (typeof PROGRAM_MODULES)[number] }) {
  const navigate = useNavigate();
  const [showReader, setShowReader] = useState(false);

  const handleDownload = () => {
    markModuleRead(String(module.id));
    const link = document.createElement('a');
    link.href = '/pdfs/modulo-04-print.pdf';
    link.download = 'Calendario-12-Noches.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    markModuleRead(String(module.id));
    const printWindow = window.open('/pdfs/modulo-04-print.pdf', '_blank');
    if (printWindow) {
      printWindow.addEventListener('load', () => {
        printWindow.print();
      });
    }
  };

  if (showReader) {
    return (
      <PdfReader
        itemId={String(module.id)}
        itemType="module"
        title={module.title}
        filename="modulo-04-print.pdf"
      />
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-primary)]">
      <header
        className="fixed top-0 left-0 right-0 z-30 border-b border-[var(--border)]/50 backdrop-blur-[12px]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div className="mx-auto flex h-[52px] max-w-4xl items-center justify-between px-3">
          <button
            type="button"
            onClick={() => navigate('/home')}
            aria-label="Volver al inicio"
            className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-start text-[var(--text-primary)]"
          >
            <ChevronLeftIcon size={20} color="var(--text-primary)" />
          </button>
          <h1 className="max-w-[60vw] truncate text-center text-[14px] font-medium text-[var(--text-primary)]">
            {module.title}
          </h1>
          <div className="min-w-[44px]" />
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 pt-[52px] pb-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[var(--accent-gold)]/15">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--accent-gold)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
              <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
            </svg>
          </div>

          <h2 className="mt-5 text-[20px] font-semibold text-[var(--text-primary)]">
            Calendario de las 12 Noches
          </h2>
          <p className="mt-2 max-w-[300px] text-[14px] leading-relaxed text-[var(--text-secondary)]">
            Imprime este calendario y cuélgalo donde lo veas cada noche. Marca cada sesión completada.
          </p>
        </div>

        <div className="mt-8 flex w-full max-w-[300px] flex-col gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="cta-button flex items-center justify-center gap-2 rounded-[12px] bg-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-white"
          >
            <DownloadIcon size={18} color="white" />
            Descargar PDF
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="cta-button flex items-center justify-center gap-2 rounded-[12px] border border-[var(--accent-gold)] p-4 text-[14px] font-semibold uppercase tracking-wide text-[var(--accent-gold)]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Imprimir
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowReader(true)}
          className="ghost-button mt-6 text-[13px] text-[var(--text-secondary)] underline underline-offset-2"
        >
          Leer en la app
        </button>
      </main>
    </div>
  );
}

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

  if (currentModule.id === 4) {
    return <PrintableModulePage module={currentModule} />;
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
