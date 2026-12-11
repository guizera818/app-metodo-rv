import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Document, Page, pdfjs } from 'react-pdf';
import {
  ChevronLeftIcon,
  MoonIcon,
  SunIcon,
} from './icons/index.jsx';
import {
  getReaderDarkMode,
  getReadingPosition,
  getStoredTheme,
  markBonusRead,
  markModuleRead,
  saveReaderDarkMode,
  saveReadingPosition,
} from '../utils/storage';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfReaderProps {
  itemId: string;
  itemType: 'module' | 'bonus';
  title: string;
  filename: string;
}

export function PdfReader({
  itemId,
  itemType,
  title,
  filename,
}: PdfReaderProps) {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 375
  );

  const [readerDarkMode, setReaderDarkMode] = useState<boolean>(() =>
    getReaderDarkMode(getStoredTheme() === 'dark')
  );

  const [resumeToastPage, setResumeToastPage] = useState<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const blobUrlRef = useRef<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const isScrollingToSaved = useRef(false);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoadError(false);
    setBlobUrl(null);
    setNumPages(0);
    setCurrentPage(1);

    const loadPdf = async () => {
      try {
        const res = await fetch(`/pdfs/${filename}`);
        if (!res.ok) throw new Error('Failed to fetch PDF');
        const blob = await res.blob();
        if (cancelled) return;
        const url = URL.createObjectURL(blob);
        blobUrlRef.current = url;
        setBlobUrl(url);
      } catch {
        if (!cancelled) {
          setLoadError(true);
        }
      }
    };

    loadPdf();

    return () => {
      cancelled = true;
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
        blobUrlRef.current = null;
      }
    };
  }, [filename, retryCount]);

  useEffect(() => {
    const saved = getReadingPosition(itemId);
    if (saved && saved.page > 1) {
      setResumeToastPage(saved.page);
      toastTimerRef.current = window.setTimeout(() => {
        scrollToPage(saved.page);
        setResumeToastPage(null);
      }, 5000);
    } else {
      setResumeToastPage(null);
    }
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [itemId]);

  const dismissToast = () => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setResumeToastPage(null);
  };

  const scrollToPage = useCallback((page: number) => {
    const el = pageRefs.current.get(page);
    if (el && scrollContainerRef.current) {
      isScrollingToSaved.current = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => {
        isScrollingToSaved.current = false;
      }, 800);
    }
  }, []);

  const handleContinueSaved = () => {
    if (resumeToastPage) {
      const target = numPages > 0 ? Math.min(resumeToastPage, numPages) : resumeToastPage;
      scrollToPage(target);
    }
    dismissToast();
  };

  const handleStartOver = () => {
    scrollToPage(1);
    saveReadingPosition(itemId, 1);
    dismissToast();
  };

  useEffect(() => {
    if (numPages <= 0) return;
    saveReadingPosition(itemId, currentPage);
    if (currentPage === numPages) {
      if (itemType === 'module') {
        markModuleRead(itemId);
      } else {
        markBonusRead(itemId);
      }
    }
  }, [currentPage, numPages, itemId, itemType]);

  const toggleReaderDarkMode = () => {
    setReaderDarkMode((prev) => {
      const next = !prev;
      saveReaderDarkMode(next);
      return next;
    });
  };

  const pageWidth = useMemo(() => {
    const padding = 24;
    if (viewportWidth <= 680) return viewportWidth - padding;
    return 656;
  }, [viewportWidth]);

  const handleDocumentLoadSuccess = ({ numPages: total }: { numPages: number }) => {
    setNumPages(total);
    if (total === 1) {
      if (itemType === 'module') {
        markModuleRead(itemId);
      } else {
        markBonusRead(itemId);
      }
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || numPages === 0) return;

    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const containerTop = container.scrollTop;
        const containerMid = containerTop + container.clientHeight * 0.3;
        let visiblePage = 1;
        for (const [pageNum, el] of pageRefs.current.entries()) {
          if (el.offsetTop <= containerMid) {
            visiblePage = pageNum;
          }
        }
        setCurrentPage(visiblePage);
      });
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [numPages]);

  const progressPercent =
    numPages > 0 ? Math.min(100, (currentPage / numPages) * 100) : 0;

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] select-none"
    >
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

          <h1 className="max-w-[55vw] truncate text-center text-[14px] font-medium text-[var(--text-primary)]">
            {title}
          </h1>

          <div className="flex items-center gap-[4px]">
            <button
              type="button"
              onClick={toggleReaderDarkMode}
              aria-label={
                readerDarkMode
                  ? 'Modo de página claro'
                  : 'Modo de página oscuro'
              }
              className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {readerDarkMode ? (
                <SunIcon size={18} color="var(--accent-gold)" />
              ) : (
                <MoonIcon size={18} color="var(--text-secondary)" />
              )}
            </button>

            <span className="min-w-[42px] text-right text-[13px] tabular-nums text-[var(--text-secondary)]">
              {numPages > 0 ? `${currentPage} / ${numPages}` : '— / —'}
            </span>
          </div>
        </div>
      </header>

      <main
        ref={scrollContainerRef}
        className="relative flex-1 overflow-y-auto overflow-x-hidden bg-[var(--bg-primary)] pt-[52px] pb-[8px]"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {loadError && (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <p className="max-w-xs text-[15px] text-[var(--text-secondary)]">
              No se pudo cargar el módulo. Verifica tu conexión a internet.
            </p>
            <button
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
              className="ghost-button mt-4 min-h-[44px] px-4 py-2 text-[14px] font-medium text-[var(--accent-gold)]"
            >
              Reintentar
            </button>
          </div>
        )}

        {!loadError && (!blobUrl || numPages === 0) && (
          <div className="flex h-full w-full flex-col items-center justify-center px-8">
            <div className="flex w-full max-w-xs flex-col items-center gap-[8px]">
              {[70, 90, 50].map((w, idx) => (
                <motion.div
                  key={idx}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 0.5 }
                      : { opacity: [0.3, 0.7, 0.3] }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : {
                          duration: 1.5,
                          repeat: Infinity,
                          ease: 'easeInOut',
                          delay: idx * 0.15,
                        }
                  }
                  className="h-[12px] rounded-[6px] bg-[var(--border)]"
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          </div>
        )}

        {blobUrl && (
          <Document
            file={blobUrl}
            onLoadSuccess={handleDocumentLoadSuccess}
            onLoadError={() => setLoadError(true)}
            loading={null}
            className="flex w-full flex-col items-center bg-[var(--bg-primary)]"
          >
            {numPages > 0 &&
              Array.from({ length: numPages }, (_, idx) => idx + 1).map(
                (pageNum) => (
                  <div
                    key={pageNum}
                    ref={(el) => {
                      if (el) pageRefs.current.set(pageNum, el);
                    }}
                    className="pdf-protected-canvas relative mb-[6px] flex justify-center overflow-hidden"
                    style={{
                      maxWidth: '100%',
                      filter: readerDarkMode
                        ? 'invert(0.85) hue-rotate(180deg)'
                        : 'none',
                    }}
                  >
                    <Page
                      pageNumber={pageNum}
                      width={pageWidth}
                      devicePixelRatio={2}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      loading={
                        <div
                          className="bg-[var(--bg-card)]"
                          style={{
                            width: pageWidth,
                            height: pageWidth * 1.414,
                          }}
                        />
                      }
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 z-10 bg-transparent"
                    />
                  </div>
                )
              )}
          </Document>
        )}
      </main>

      <AnimatePresence>
        {resumeToastPage && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.3, ease: 'easeOut' }}
            className="fixed bottom-[20px] left-1/2 z-40 w-[calc(100%-32px)] max-w-[320px] -translate-x-1/2 rounded-[12px] border border-[var(--border)] bg-[var(--bg-card)] p-[16px] shadow-lg"
          >
            <p className="text-center text-sm font-medium text-[var(--text-primary)]">
              ¿Continuar en la página {resumeToastPage}?
            </p>
            <div className="mt-3 flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={handleContinueSaved}
                className="ghost-button min-h-[44px] px-2 text-sm font-semibold text-[var(--accent-gold)]"
              >
                Continuar
              </button>
              <button
                type="button"
                onClick={handleStartOver}
                className="ghost-button min-h-[44px] px-2 text-sm text-[var(--text-secondary)]"
              >
                Desde el inicio
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        aria-hidden="true"
        className="fixed bottom-0 left-0 right-0 z-30 h-[3px] w-full bg-[var(--border)]"
      >
        <div
          className="h-full bg-[var(--accent-gold)]"
          style={{
            width: `${progressPercent}%`,
            transition: 'width 300ms ease',
          }}
        />
      </div>
    </div>
  );
}
