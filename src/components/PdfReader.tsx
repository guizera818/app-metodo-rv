import {
  TouchEvent as ReactTouchEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, PanInfo, motion, useReducedMotion } from 'framer-motion';
import { Document, Page, pdfjs } from 'react-pdf';
import {
  ChevronLeftIcon,
  GridIcon,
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

function getTouchDistance(touches: ReactTouchEvent['touches']): number {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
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
  const [direction, setDirection] = useState<number>(1);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 375
  );

  // Reader-specific dark filter preference
  const [readerDarkMode, setReaderDarkMode] = useState<boolean>(() =>
    getReaderDarkMode(getStoredTheme() === 'dark')
  );

  // Zoom & Pan state
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const panStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);
  const lastTapRef = useRef<number>(0);

  // Reading position resume toast
  const [resumeToastPage, setResumeToastPage] = useState<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Thumbnail drawer state
  const [isIndexOpen, setIsIndexOpen] = useState<boolean>(false);

  // Active blob ref to revoke cleanly
  const blobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Fetch PDF as Blob URL for anti-download protection
  useEffect(() => {
    let cancelled = false;
    setLoadError(false);
    setBlobUrl(null);
    setNumPages(0);
    setCurrentPage(1);
    setZoom(1);
    setPan({ x: 0, y: 0 });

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

  // Check saved reading position when document opens
  useEffect(() => {
    const saved = getReadingPosition(itemId);
    if (saved && saved.page > 1) {
      setResumeToastPage(saved.page);
      toastTimerRef.current = window.setTimeout(() => {
        setDirection(1);
        setCurrentPage((prev) => (prev === 1 ? saved.page : prev));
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

  const handleContinueSaved = () => {
    if (resumeToastPage) {
      const target = numPages > 0 ? Math.min(resumeToastPage, numPages) : resumeToastPage;
      setDirection(target >= currentPage ? 1 : -1);
      setCurrentPage(target);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
    dismissToast();
  };

  const handleStartOver = () => {
    setDirection(-1);
    setCurrentPage(1);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    saveReadingPosition(itemId, 1);
    dismissToast();
  };

  // Persist reading position & mark read on last page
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

  const goToPage = useCallback(
    (nextPage: number) => {
      if (numPages <= 0) return;
      const clamped = Math.max(1, Math.min(numPages, nextPage));
      if (clamped === currentPage) return;
      setDirection(clamped > currentPage ? 1 : -1);
      setCurrentPage(clamped);
      setZoom(1);
      setPan({ x: 0, y: 0 });
    },
    [currentPage, numPages]
  );

  // Keyboard arrow navigation for desktop convenience
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isIndexOpen) return;
      if (e.key === 'ArrowRight') goToPage(currentPage + 1);
      if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentPage, goToPage, isIndexOpen]);

  const toggleReaderDarkMode = () => {
    setReaderDarkMode((prev) => {
      const next = !prev;
      saveReaderDarkMode(next);
      return next;
    });
  };

  // Page width: 100% edge-to-edge on mobile; capped nicely on desktop
  const pageWidth = useMemo(() => {
    if (viewportWidth <= 680) return viewportWidth;
    return 680;
  }, [viewportWidth]);

  const handleDocumentLoadSuccess = ({ numPages: total }: { numPages: number }) => {
    setNumPages(total);
    if (currentPage > total) {
      setCurrentPage(total);
    }
    if (total === 1) {
      if (itemType === 'module') {
        markModuleRead(itemId);
      } else {
        markBonusRead(itemId);
      }
    }
    // Revoke blob URL after Document loads as required
    if (blobUrlRef.current) {
      const urlToRevoke = blobUrlRef.current;
      blobUrlRef.current = null;
      window.setTimeout(() => URL.revokeObjectURL(urlToRevoke), 100);
    }
  };

  // Swipe handling when zoom === 1
  const handleSwipeDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (zoom > 1) return;
    const minDistance = 50;
    const minVelocity = 300; // 0.3 px/ms
    if (
      info.offset.x <= -minDistance &&
      (info.velocity.x < -minVelocity || Math.abs(info.offset.x) > 85)
    ) {
      goToPage(currentPage + 1);
    } else if (
      info.offset.x >= minDistance &&
      (info.velocity.x > minVelocity || Math.abs(info.offset.x) > 85)
    ) {
      goToPage(currentPage - 1);
    }
  };

  // Double-tap zoom toggle (1x <-> 2x)
  const handleDoubleTapCheck = () => {
    const now = Date.now();
    if (now - lastTapRef.current < 280) {
      lastTapRef.current = 0;
      setZoom((prev) => {
        if (prev > 1.05) {
          setPan({ x: 0, y: 0 });
          return 1;
        }
        return 2;
      });
    } else {
      lastTapRef.current = now;
    }
  };

  // Pinch-to-zoom & zoomed pan touch handlers
  const handleTouchStart = (e: ReactTouchEvent<HTMLElement>) => {
    if (e.touches.length === 2) {
      pinchStartDistRef.current = getTouchDistance(e.touches);
      pinchStartZoomRef.current = zoom;
      panStartRef.current = null;
    } else if (e.touches.length === 1 && zoom > 1) {
      panStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        origX: pan.x,
        origY: pan.y,
      };
    }
  };

  const handleTouchMove = (e: ReactTouchEvent<HTMLElement>) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dist = getTouchDistance(e.touches);
      const scaleRatio = dist / pinchStartDistRef.current;
      const nextZoom = Math.max(1, Math.min(3, pinchStartZoomRef.current * scaleRatio));
      setZoom(nextZoom);
      if (nextZoom <= 1.02) {
        setPan({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1 && zoom > 1 && panStartRef.current) {
      const dx = e.touches[0].clientX - panStartRef.current.x;
      const dy = e.touches[0].clientY - panStartRef.current.y;
      const maxPanX = ((pageWidth * zoom) - pageWidth) / 2 + 40;
      const maxPanY = 260 * (zoom - 1);
      setPan({
        x: Math.max(-maxPanX, Math.min(maxPanX, panStartRef.current.origX + dx)),
        y: Math.max(-maxPanY, Math.min(maxPanY, panStartRef.current.origY + dy)),
      });
    }
  };

  const handleTouchEnd = (e: ReactTouchEvent<HTMLElement>) => {
    if (e.touches.length < 2) {
      pinchStartDistRef.current = null;
    }
    if (e.touches.length === 0) {
      panStartRef.current = null;
      if (zoom < 1.05) {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    }
  };

  const progressPercent =
    numPages > 0 ? Math.min(100, (currentPage / numPages) * 100) : 0;

  // Render at most 3 pages in DOM: prev, current, next (plus thumbnails only when drawer is open)
  const preloadPages = useMemo(() => {
    const pages: number[] = [];
    if (currentPage - 1 >= 1) pages.push(currentPage - 1);
    if (currentPage + 1 <= numPages) pages.push(currentPage + 1);
    return pages;
  }, [currentPage, numPages]);

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] select-none"
    >
      {/* Top Bar: fixed 52px, --bg-primary 90% + backdrop-blur 12px */}
      <header
        className="fixed top-0 left-0 right-0 z-30 border-b border-[var(--border)]/50 backdrop-blur-[12px]"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)',
          paddingTop: 'env(safe-area-inset-top, 0px)',
        }}
      >
        <div className="mx-auto flex h-[52px] max-w-4xl items-center justify-between px-3">
          {/* Left: Back chevron */}
          <button
            type="button"
            onClick={() => navigate('/home')}
            aria-label="Volver al inicio"
            className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-start text-[var(--text-primary)]"
          >
            <ChevronLeftIcon size={20} color="var(--text-primary)" />
          </button>

          {/* Center: Title */}
          <h1 className="max-w-[60vw] truncate text-center text-[14px] font-medium text-[var(--text-primary)]">
            {title}
          </h1>

          {/* Right: Reader Dark Toggle + Grid Icon (12px gap) + Page Indicator */}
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

            <button
              type="button"
              onClick={() => setIsIndexOpen(true)}
              disabled={numPages === 0}
              aria-label="Índice de páginas"
              className="ghost-button flex min-h-[44px] min-w-[44px] items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
            >
              <GridIcon size={18} color="currentColor" />
            </button>

            <span className="min-w-[42px] text-right text-[13px] tabular-nums text-[var(--text-secondary)]">
              {numPages > 0 ? `${currentPage} / ${numPages}` : '— / —'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Reading Area */}
      <main
        className="relative flex-1 overflow-y-auto overflow-x-hidden bg-[var(--bg-primary)] pt-[52px] pb-[6px]"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={handleDoubleTapCheck}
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

        {/* Loading Skeleton (3 pulsing horizontal bars) */}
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
            className="flex min-h-full w-full items-start justify-center bg-[var(--bg-primary)]"
          >
            {numPages > 0 && (
              <div className="relative flex min-h-[calc(100dvh-58px)] w-full items-center justify-center overflow-hidden bg-[var(--bg-primary)]">
                <AnimatePresence mode="popLayout" custom={direction} initial={false}>
                  <motion.div
                    key={currentPage}
                    custom={direction}
                    variants={{
                      enter: (dir: number) => ({
                        x: prefersReducedMotion ? 0 : dir > 0 ? '100%' : '-100%',
                        opacity: prefersReducedMotion ? 0 : 0.9,
                      }),
                      center: {
                        x: 0,
                        opacity: 1,
                      },
                      exit: (dir: number) => ({
                        x: prefersReducedMotion ? 0 : dir > 0 ? '-100%' : '100%',
                        opacity: prefersReducedMotion ? 0 : 0.9,
                      }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.25,
                      ease: 'easeOut',
                    }}
                    drag={zoom === 1 ? 'x' : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.35}
                    onDragEnd={handleSwipeDragEnd}
                    className="relative flex w-full justify-center touch-pan-y"
                  >
                    <div
                      className="pdf-protected-canvas relative"
                      style={{
                        transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                        transformOrigin: 'center center',
                        transition: pinchStartDistRef.current
                          ? 'none'
                          : 'transform 300ms ease',
                        filter: readerDarkMode
                          ? 'invert(0.85) hue-rotate(180deg)'
                          : 'none',
                      }}
                    >
                      <Page
                        pageNumber={currentPage}
                        width={pageWidth}
                        renderTextLayer={false}
                        renderAnnotationLayer={false}
                        loading={null}
                      />
                      {/* Transparent protective interaction layer */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 z-10 bg-transparent"
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Pre-render only immediate prev & next pages offscreen (max 3 pages in DOM) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none fixed -left-[9999px] top-0 opacity-0"
                >
                  {preloadPages.map((pg) => (
                    <Page
                      key={`preload-${pg}`}
                      pageNumber={pg}
                      width={pageWidth}
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      loading={null}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Thumbnail Index Slide-Up Panel */}
            <AnimatePresence>
              {isIndexOpen && numPages > 0 && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setIsIndexOpen(false)}
                    className="fixed inset-0 z-40 bg-black/40"
                  />

                  <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    drag="y"
                    dragConstraints={{ top: 0, bottom: 400 }}
                    dragElastic={0.15}
                    onDragEnd={(_e, info) => {
                      if (info.offset.y > 90 || info.velocity.y > 350) {
                        setIsIndexOpen(false);
                      }
                    }}
                    className="fixed bottom-0 left-0 right-0 z-50 flex h-[70dvh] flex-col rounded-t-[20px] bg-[var(--bg-card)] shadow-2xl"
                  >
                    {/* Drag handle: 40x4px, --border, centered, 8px from top */}
                    <div className="flex justify-center pt-[8px] pb-3">
                      <div className="h-[4px] w-[40px] rounded-full bg-[var(--border)]" />
                    </div>

                    <div className="flex items-center justify-between px-5 pb-3">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        Páginas ({numPages})
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsIndexOpen(false)}
                        className="text-xs font-medium text-[var(--text-secondary)]"
                      >
                        Cerrar
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto px-5 pb-8">
                      <div className="grid grid-cols-3 gap-[8px]">
                        {Array.from({ length: numPages }, (_, idx) => idx + 1).map(
                          (pageNum) => {
                            const isCurrent = pageNum === currentPage;
                            return (
                              <button
                                key={pageNum}
                                type="button"
                                onClick={() => {
                                  goToPage(pageNum);
                                  setIsIndexOpen(false);
                                }}
                                className="flex flex-col items-center gap-1.5"
                              >
                                <div
                                  className={`pdf-protected-canvas overflow-hidden rounded-[8px] ${
                                    isCurrent
                                      ? 'border-2 border-[var(--accent-gold)]'
                                      : 'border border-[var(--border)]'
                                  }`}
                                  style={{
                                    filter: readerDarkMode
                                      ? 'invert(0.85) hue-rotate(180deg)'
                                      : 'none',
                                  }}
                                >
                                  <Page
                                    pageNumber={pageNum}
                                    width={100}
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                    loading={
                                      <div className="h-[140px] w-[100px] bg-[var(--bg-primary)]" />
                                    }
                                  />
                                </div>
                                <span
                                  className={`text-[11px] tabular-nums ${
                                    isCurrent
                                      ? 'font-semibold text-[var(--accent-gold)]'
                                      : 'text-[var(--text-secondary)]'
                                  }`}
                                >
                                  {pageNum}
                                </span>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </Document>
        )}
      </main>

      {/* Saved Reading Position Toast */}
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

      {/* Bottom 3px Progress Bar */}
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
