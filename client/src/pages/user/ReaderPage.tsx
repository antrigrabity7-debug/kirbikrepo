import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { 
  ArrowLeft, AlertTriangle, 
  ZoomIn, ZoomOut, Maximize2, Minimize2, 
  ChevronLeft, ChevronRight, Star, 
  BookOpen, Volume2, VolumeX, X
} from 'lucide-react';
import api from '../../lib/axios';
import { PageLoader } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import toast from 'react-hot-toast';
import { PageFlip } from 'page-flip';
import * as pdfjsLib from 'pdfjs-dist';

// Static audio page-turn sound assets
const pageTurnSoundWav = '/page-turn.wav';
const pageTurnSoundMp3 = '/page-turn.mp3';

// Load worker using Vite static asset loader
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export default function ReaderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // References
  const bookRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const pageFlipRef = useRef<PageFlip | null>(null);
  const renderedPagesRef = useRef<Set<number>>(new Set());
  const renderTasksRef = useRef<Map<number, any>>(new Map());
  const progressTimeoutRef = useRef<any>(null);
  const dragStart = useRef({ x: 0, y: 0 });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isInitialLoadRef = useRef(true);

  // State
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [sliderValue, setSliderValue] = useState<number>(1);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [localBookmarks, setLocalBookmarks] = useState<number[]>([]);
  const [showBookmarksPanel, setShowBookmarksPanel] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isSavingProgress, setIsSavingProgress] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    try {
      return localStorage.getItem('bookPageMuted') === 'true';
    } catch {
      return false;
    }
  });

  // Initialize page flip sound
  useEffect(() => {
    const selectedSound = localStorage.getItem('bookPageSound') || 'mp3';
    const soundSrc = selectedSound === 'wav' ? pageTurnSoundWav : pageTurnSoundMp3;
    const audio = new Audio(soundSrc);
    audio.volume = 0.5;
    audio.muted = isMuted;
    audio.load();
    audioRef.current = audio;

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Sync mute state changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
    try {
      localStorage.setItem('bookPageMuted', String(isMuted));
    } catch {
      // ignore
    }
  }, [isMuted]);

  const playPageTurnSound = () => {
    if (isMuted) return;
    const audio = audioRef.current;
    if (audio) {
      try {
        if (!audio.paused) {
          audio.pause();
        }
        audio.currentTime = 0;
        audio.play().catch((err) => {
          // Autoplay policy blocker catches (ignore if user has not interacted yet)
          console.warn('Audio playback was prevented by the browser:', err);
        });
      } catch (err) {
        console.error('Audio playback error:', err);
      }
    }
  };

  // Load Book metadata, Signed PDF URL, and reading state from API
  const { data, isLoading, error } = useQuery({
    queryKey: ['book-view', id],
    queryFn: async () => {
      const { data } = await api.getPdfViewUrl(id!);
      return data.data as { 
        signedUrl: string; 
        bookTitle: string; 
        userEmail: string; 
        lastPage: number; 
        bookmarks: number[];
      };
    },
    enabled: !!id,
    retry: false,
  });

  // Handle PDF parsing via PDF.js
  useEffect(() => {
    if (!data?.signedUrl) return;

    const loadPDF = async () => {
      try {
        setPdfLoading(true);
        setPdfError(null);

        // Stream PDF through the server proxy to avoid CORS issues
        const loadingTask = pdfjsLib.getDocument({
          url: `${api.defaults.baseURL || '/api'}/books/${id}/pdf-proxy`,
          httpHeaders: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
          withCredentials: false,
        });

        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
        setPdfLoading(false);

        // Seed localStorage from server-saved progress
        if (id && data?.lastPage && data.lastPage > 0) {
          try {
            localStorage.setItem(`reading_progress_${id}`, String(data.lastPage));
          } catch {
            // ignore
          }
        }

        // Set initial bookmarks
        if (data.bookmarks) {
          setLocalBookmarks(data.bookmarks);
        }
      } catch (err: any) {
        console.error('Error loading PDF document:', err);
        setPdfError('Failed to load the PDF. Please refresh the page and try again.');
        setPdfLoading(false);
      }
    };

    loadPDF();
  }, [data]);

  // Save progress (debounced)
  const saveProgressDebounced = (pageNum: number) => {
    if (progressTimeoutRef.current) {
      clearTimeout(progressTimeoutRef.current);
    }

    if (id) {
      try {
        localStorage.setItem(`reading_progress_${id}`, String(pageNum));
      } catch {
        // Storage quota exceeded – ignore
      }
    }
    
    progressTimeoutRef.current = setTimeout(async () => {
      if (!id) return;
      try {
        setIsSavingProgress(true);
        await api.saveBookProgress(id, pageNum);
      } catch (err) {
        console.error('Failed to save reading progress:', err);
      } finally {
        setIsSavingProgress(false);
      }
    }, 1500); // Trigger save after 1.5 seconds of page inactivity
  };

  // Handle resize to update isMobile state dynamically
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Initialize PageFlip library once PDF metadata and pages are ready in DOM
  useEffect(() => {
    if (!pdfDoc || totalPages === 0 || !bookRef.current) return;

    isInitialLoadRef.current = true;
    let flip: PageFlip | null = null;
    
    const initFlip = () => {
      if (!bookRef.current) return;
      
      flip = new PageFlip(bookRef.current, {
        width: 450,
        height: 600,
        size: 'stretch',
        minWidth: 280,
        maxWidth: 600,
        minHeight: 380,
        maxHeight: 800,
        drawShadow: true,
        showCover: !isMobile,
        flippingTime: 550,
        useMouseEvents: zoom === 1,
        maxShadowOpacity: 0.25,
        mode: isMobile ? 'portrait' : 'landscape',
      } as any);

      const pages = bookRef.current.querySelectorAll('.page-element') as NodeListOf<HTMLElement>;
      
      if (pages.length > 0) {
        flip.loadFromHTML(pages);
        pageFlipRef.current = flip;

        // Jump to saved progress page if applicable
        const targetPage = currentPage && currentPage <= totalPages ? currentPage : (data?.lastPage && data.lastPage <= totalPages ? data.lastPage : 1);
        if (targetPage > 1) {
          setTimeout(() => {
            if (flip) {
              flip.turnToPage(targetPage - 1);
              setCurrentPage(targetPage);
              setSliderValue(targetPage);
              
              // Mark initial load complete after jump animation finishes
              setTimeout(() => {
                isInitialLoadRef.current = false;
              }, 600);
            }
          }, 350);
        } else {
          isInitialLoadRef.current = false;
        }
      }

      // Sync active page state with component
      flip.on('flip', (e) => {
        const pageIndex = e.data;
        const pageNum = pageIndex + 1;
        setCurrentPage(pageNum);
        saveProgressDebounced(pageNum);

        // Play page turn sound only if user turns the page (after initial load jump)
        if (!isInitialLoadRef.current) {
          playPageTurnSound();
        }
      });
    };

    initFlip();

    // Resize observer to update canvas page elements dynamically
    const handleResize = () => {
      if (pageFlipRef.current) {
        try {
          pageFlipRef.current.update({});
        } catch (e) {
          // ignore
        }
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (flip) {
        try {
          flip.destroy();
        } catch (e) {
          console.warn('StPageFlip destroy cleanup exception ignored', e);
        }
      }
      pageFlipRef.current = null;
    };
  }, [pdfDoc, totalPages, isMobile]);

  // Lazy loading pages handler
  useEffect(() => {
    if (!pdfDoc) return;

    // Render active pages window [currentPage - 2, currentPage + 2]
    const renderStart = Math.max(1, currentPage - 2);
    const renderEnd = Math.min(totalPages, currentPage + 2);

    for (let i = renderStart; i <= renderEnd; i++) {
      renderPage(i);
    }

    // Clean up pages far outside active window to conserve RAM
    const renderTasks = renderTasksRef.current;
    const renderedPages = renderedPagesRef.current;

    Array.from(renderedPages).forEach((pageNum) => {
      if (pageNum < currentPage - 3 || pageNum > currentPage + 3) {
        // Cancel active rendering task
        const task = renderTasks.get(pageNum);
        if (task) {
          task.cancel();
          renderTasks.delete(pageNum);
        }
        renderedPages.delete(pageNum);

        // Erase canvas pixels & collapse size
        const canvas = document.getElementById(`page-canvas-${pageNum}`) as HTMLCanvasElement;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
          canvas.width = 0;
          canvas.height = 0;
        }
      }
    });
  }, [currentPage, pdfDoc, totalPages]);

  // Perform PDF page canvas rendering
  const renderPage = async (pageNum: number) => {
    if (!pdfDoc) return;
    const renderedPages = renderedPagesRef.current;
    const renderTasks = renderTasksRef.current;

    if (renderedPages.has(pageNum)) return; // Already rendered or rendering

    renderedPages.add(pageNum);

    try {
      const page = await pdfDoc.getPage(pageNum);
      const canvas = document.getElementById(`page-canvas-${pageNum}`) as HTMLCanvasElement;
      if (!canvas) {
        renderedPages.delete(pageNum);
        return;
      }

      const context = canvas.getContext('2d');
      if (!context) {
        renderedPages.delete(pageNum);
        return;
      }

      // Render at a high 2.0x scale so zoomed text is extremely sharp
      const viewport = page.getViewport({ scale: 2.0 });
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };

      const renderTask = page.render(renderContext as any);
      renderTasks.set(pageNum, renderTask);

      await renderTask.promise;
      renderTasks.delete(pageNum);

      // Draw watermark context
      if (data?.userEmail) {
        drawWatermark(canvas, context, data.userEmail);
      }
    } catch (err: any) {
      if (err.name !== 'RenderingCancelledException') {
        console.error(`Error rendering page ${pageNum}:`, err);
        renderedPages.delete(pageNum);
      }
    }
  };

  // Watermark drawing onto canvas pixels
  const drawWatermark = (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, email: string) => {
    ctx.save();
    
    // Proportional watermark text sizes
    const fontSize = Math.round(canvas.width / 22);
    ctx.font = `bold ${fontSize}px sans-serif`;
    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)'; // slate-400 with very low opacity
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Set diagonal rotation
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-32 * Math.PI / 180);

    const watermarkText = `Purchased by: ${email}`;

    // Draw grid pattern (top, center, bottom) to avoid cropping
    ctx.fillText(watermarkText, 0, 0);
    ctx.fillText(watermarkText, -canvas.width / 4, -canvas.height / 3);
    ctx.fillText(watermarkText, canvas.width / 4, canvas.height / 3);

    ctx.restore();
  };

  // Sync local sliderValue state with currentPage when it changes
  useEffect(() => {
    setSliderValue(currentPage);
  }, [currentPage]);

  // Panning Controls (Desktop mouse-drag & Mobile touch-panning when zoomed)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoom === 1) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoom === 1) return;
    const x = e.clientX - dragStart.current.x;
    const y = e.clientY - dragStart.current.y;
    
    // Constraint bounds: prevent user from panning out of bounds entirely
    const boundX = window.innerWidth * (zoom - 1);
    const boundY = window.innerHeight * (zoom - 1);
    const constrainedX = Math.max(-boundX, Math.min(boundX, x));
    const constrainedY = Math.max(-boundY, Math.min(boundY, y));

    setPan({ x: constrainedX, y: constrainedY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (zoom === 1 || e.touches.length !== 1) return;
    setIsDragging(true);
    const touch = e.touches[0];
    dragStart.current = { x: touch.clientX - pan.x, y: touch.clientY - pan.y };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || zoom === 1 || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const x = touch.clientX - dragStart.current.x;
    const y = touch.clientY - dragStart.current.y;

    const boundX = window.innerWidth * (zoom - 1);
    const boundY = window.innerHeight * (zoom - 1);
    const constrainedX = Math.max(-boundX, Math.min(boundX, x));
    const constrainedY = Math.max(-boundY, Math.min(boundY, y));

    setPan({ x: constrainedX, y: constrainedY });
  };

  // Zoom management
  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.5, 3.0));
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const nextZoom = Math.max(prev - 0.5, 1.0);
      if (nextZoom === 1) setPan({ x: 0, y: 0 }); // reset pan on reset zoom
      return nextZoom;
    });
  };

  // Fullscreen support
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => toast.error('Fullscreen mode is not supported by your browser.'));
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  // Bookmarking controller
  const handleToggleBookmark = async () => {
    if (!id) return;
    const isBookmarked = localBookmarks.includes(currentPage);
    
    try {
      if (isBookmarked) {
        await api.deleteBookBookmark(id, currentPage);
        setLocalBookmarks(prev => prev.filter(p => p !== currentPage));
        toast.success(`Removed bookmark from page ${currentPage}`);
      } else {
        await api.addBookBookmark(id, currentPage);
        setLocalBookmarks(prev => [...prev, currentPage].sort((a, b) => a - b));
        toast.success(`Bookmarked page ${currentPage}`);
      }
    } catch (err) {
      toast.error('Could not save bookmark selection.');
    }
  };

  // Navigate to target bookmarked page
  const handleJumpToPage = (pageNum: number) => {
    if (!pageFlipRef.current || pageNum < 1 || pageNum > totalPages) return;
    pageFlipRef.current.turnToPage(pageNum - 1);
    setCurrentPage(pageNum);
    setShowBookmarksPanel(false);
  };

  // Security Copy Protections & Keyboard Arrow turning
  useEffect(() => {
    // 1. Disable Right Click
    const preventRightClick = (e: MouseEvent) => {
      e.preventDefault();
      toast('🔒 Right-click disabled. Content is copy-protected.', { icon: '🔑', duration: 2000 });
    };

    // 2. Keyboard turning & screenshot warning
    const detectScreenshotWarning = (e: KeyboardEvent) => {
      // Arrow navigation (only if not typing in any input element)
      const activeEl = document.activeElement;
      const isInput = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
      if (!isInput) {
        if (e.key === 'ArrowLeft') {
          pageFlipRef.current?.turnToPrevPage();
        } else if (e.key === 'ArrowRight') {
          pageFlipRef.current?.turnToNextPage();
        }
      }

      if (
        e.key === 'PrintScreen' ||
        (e.metaKey && e.shiftKey && (e.key === 'S' || e.key === 's'))
      ) {
        toast.error('⚠ Screenshot trigger detected. Copying is strictly prohibited!', { duration: 5000 });
      }

      // Disable browser print (Ctrl+P / Cmd+P)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        toast.error('⚠ Print disabled. Content is copy-protected!', { duration: 5000 });
      }
    };

    const detectBlurScreenshot = () => {
      console.warn('Reader window focus shifted. Content screenshot warning active.');
    };

    document.addEventListener('contextmenu', preventRightClick);
    window.addEventListener('keydown', detectScreenshotWarning);
    window.addEventListener('blur', detectBlurScreenshot);

    return () => {
      document.removeEventListener('contextmenu', preventRightClick);
      window.removeEventListener('keydown', detectScreenshotWarning);
      window.removeEventListener('blur', detectBlurScreenshot);
    };
  }, [totalPages]); // Re-register keydown handler when totalPages loads

  if (isLoading || pdfLoading) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-950 text-slate-100">
        <PageLoader />
        <p className="mt-4 text-slate-400">Loading secure digital book reader...</p>
        <span className="mt-2 text-xs text-slate-500">Decrypting document streams and assets...</span>
      </div>
    );
  }

  if (error || pdfError || !data) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-slate-950 px-4 text-center text-slate-100">
        <div className="rounded-full bg-red-500/10 p-4 text-red-500">
          <AlertTriangle className="h-12 w-12" />
        </div>
        <h1 className="mt-4 text-2xl font-bold">Failed to Load Book</h1>
        <p className="mt-2 max-w-md text-slate-400">
          {pdfError || 'You do not own this book, or your download link has expired.'}
        </p>
        <div className="mt-6 flex gap-4">
          <Button onClick={() => navigate(-1)} variant="outline">
            Go Back
          </Button>
          <Button onClick={() => navigate('/library')}>
            My Library
          </Button>
        </div>
      </div>
    );
  }

  // Dynamic zoom style definition
  const zoomStyle = zoom > 1 
    ? {
        transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        transformOrigin: 'center center',
        cursor: isDragging ? 'grabbing' : 'grab',
      }
    : {
        transform: 'none',
        transformOrigin: 'center center',
      };

  return (
    <div 
      ref={containerRef}
      className="flex h-screen flex-col select-none overflow-hidden bg-slate-950 text-slate-100 transition-colors duration-200"
    >
      {/* Reader Control Header */}
      <header className="z-20 flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800 shadow-md text-slate-100 transition-colors duration-200">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
            title="Go Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex flex-col max-w-[120px] xs:max-w-[180px] sm:max-w-xs md:max-w-md">
            <h1 className="text-xs md:text-sm font-bold tracking-tight truncate text-slate-200" title={data.bookTitle}>{data.bookTitle}</h1>
            {isSavingProgress && (
              <span className="text-[10px] text-brand-400 animate-pulse font-semibold">Saving progress...</span>
            )}
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-1 md:gap-2">
          {/* Mute/Unmute Toggle */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX className="h-4 w-4 md:h-5 md:w-5 text-red-400" /> : <Volume2 className="h-4 w-4 md:h-5 md:w-5" />}
          </button>

          {/* Bookmarks Panel Toggle */}
          <button
            onClick={() => setShowBookmarksPanel(!showBookmarksPanel)}
            className={`rounded-lg p-2 transition-colors ${showBookmarksPanel ? 'bg-brand-500/20 text-brand-400' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
            title="Bookmarks Panel"
          >
            <BookOpen className="h-4 w-4 md:h-5 md:w-5" />
          </button>

          {/* Add Bookmark button */}
          <button
            onClick={handleToggleBookmark}
            className={`rounded-lg p-2 transition-colors ${localBookmarks.includes(currentPage) ? 'text-amber-500 fill-amber-500 hover:bg-slate-800' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
            title={localBookmarks.includes(currentPage) ? 'Remove Bookmark' : 'Bookmark Page'}
          >
            <Star className="h-4 w-4 md:h-5 md:w-5" />
          </button>

          {/* Zoom Buttons */}
          <div className="hidden sm:flex items-center gap-1 border-r border-slate-800 pr-2 mr-2">
            <button
              onClick={handleZoomOut}
              disabled={zoom === 1}
              className={`rounded-lg p-2 transition-colors ${zoom === 1 ? 'opacity-30 cursor-not-allowed text-slate-500' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
              title="Zoom Out"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <span className="text-xs font-bold w-12 text-center text-slate-300 select-none">{Math.round(zoom * 100)}%</span>
            <button
              onClick={handleZoomIn}
              disabled={zoom === 3.0}
              className={`rounded-lg p-2 transition-colors ${zoom === 3.0 ? 'opacity-30 cursor-not-allowed text-slate-500' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`}
              title="Zoom In"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
          </div>

          {/* Fullscreen Toggle */}
          <button
            onClick={handleToggleFullscreen}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4 md:h-5 md:w-5" /> : <Maximize2 className="h-4 w-4 md:h-5 md:w-5" />}
          </button>
        </div>
      </header>

      {/* Main Reader Viewport */}
      <div className="flex-1 flex overflow-hidden relative">
        <div 
          className="flex-1 flex items-center justify-center p-4 overflow-auto relative bg-slate-900"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
        >
          {/* Zoom & Panning Wrapper */}
          <div 
            style={zoomStyle} 
            className={`transform-gpu transition-transform duration-200 select-none ${isDragging ? 'transition-none' : ''}`}
          >
            {/* Sizing Container: Enforces aspect ratio for the book */}
            <div className="w-[90vw] md:w-[85vw] max-w-[450px] md:max-w-[900px] aspect-[3/4] md:aspect-[3/2] max-h-[60vh] md:max-h-[70vh] flex items-center justify-center relative">
              
              {/* Realistic Hardcover Book Backing */}
              {zoom === 1 && (
                <div 
                  className={`absolute inset-y-0 -inset-x-5 bg-gradient-to-br from-[#2c1b0c] to-[#120a04] dark:from-[#1b1c1e] dark:to-[#0f0f10] rounded-2xl shadow-[0_30px_70px_rgba(0,0,0,0.85)] border-4 border-[#3e2712]/30 dark:border-stone-850 transition-all duration-300 pointer-events-none ${
                    !isMobile && currentPage === 1 
                      ? "left-[50%] right-[-20px] rounded-l-none" 
                      : "left-[-20px] right-[-20px]" 
                  }`}
                >
                  {/* Gold Embossed Page Edges Mockup */}
                  {!isMobile && currentPage > 1 ? (
                    <>
                      {/* Left stacked page edges */}
                      <div className="absolute left-[-10px] top-[6px] bottom-[6px] w-[8px] bg-slate-200/90 border-r border-slate-350 dark:bg-stone-800 dark:border-stone-900 rounded-l shadow-inner" />
                      {/* Right stacked page edges */}
                      <div className="absolute right-[-10px] top-[6px] bottom-[6px] w-[8px] bg-slate-200/90 border-l border-slate-350 dark:bg-stone-800 dark:border-stone-900 rounded-r shadow-inner" />
                      {/* Spine center shadow */}
                      <div className="absolute left-[50%] top-[4px] bottom-[4px] w-[20px] bg-gradient-to-r from-black/50 via-transparent to-black/50 -translate-x-[50%] z-20" />
                    </>
                  ) : (
                    /* Closed book right page stack thickness */
                    <div className="absolute right-[-10px] top-[6px] bottom-[6px] w-[8px] bg-slate-200/90 border-l border-slate-350 dark:bg-stone-800 dark:border-stone-900 rounded-r shadow-inner" />
                  )}
                </div>
              )}

              {/* StPageFlip Interactive Container */}
              <div 
                ref={bookRef} 
                className={`flip-book w-full h-full ${zoom > 1 ? 'pointer-events-none' : ''} relative z-10`}
              >
                {/* Generate page elements dynamically */}
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  const isEven = pageNum % 2 === 0;
                  
                  return (
                    <div 
                      key={pageNum}
                      className="page-element bg-white border border-slate-200 shadow-2xl relative overflow-hidden transition-colors"
                      data-density={pageNum === 1 ? 'hard' : 'soft'}
                    >
                      {/* Page content frame */}
                      <div className="w-full h-full relative flex flex-col justify-between p-3 select-none">
                        
                        {/* Render PDF page content onto canvas */}
                        <div className="flex-1 flex items-center justify-center overflow-hidden">
                          <canvas 
                            id={`page-canvas-${pageNum}`}
                            className="max-w-full max-h-full object-contain pointer-events-none select-none"
                          />
                        </div>

                        {/* Spine Crease Shadows */}
                        {!isMobile && pageNum > 1 && (
                          isEven ? (
                            <div className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l from-black/8 to-transparent pointer-events-none" />
                          ) : (
                            <div className="absolute top-0 left-0 w-8 h-full bg-gradient-to-r from-black/8 to-transparent pointer-events-none" />
                          )
                        )}

                        {/* Header/Footer Page metadata indicators */}
                        {pageNum > 1 && (
                          <div className="absolute bottom-2 left-0 right-0 flex justify-between px-6 text-[10px] opacity-40 font-mono select-none text-slate-700">
                            <span>{data.bookTitle}</span>
                            <span>{pageNum}</span>
                          </div>
                        )}
                        
                        {/* Loader skeleton fallback when page is offscreen/unrendered */}
                        {!renderedPagesRef.current.has(pageNum) && (
                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/5 select-none">
                            <div className="animate-pulse flex flex-col items-center">
                              <BookOpen className="h-8 w-8 opacity-25 mb-2" />
                              <span className="text-xs opacity-40 font-medium">Page {pageNum} loading...</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Side Bookmarks Panel (Absolute overlay on mobile, relative on desktop) */}
        {showBookmarksPanel && (
          <aside className="absolute right-0 top-0 bottom-0 md:relative w-64 h-full z-30 flex flex-col p-4 bg-slate-900 border-l border-slate-800 transition-all duration-200 text-slate-200 shadow-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">My Bookmarks</h2>
              <button 
                onClick={() => setShowBookmarksPanel(false)}
                className="md:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors"
                title="Close Panel"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-none">
              {localBookmarks.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center opacity-30">
                  <Star className="h-8 w-8 mb-2 stroke-[1.5]" />
                  <p className="text-xs font-medium text-slate-400">No bookmarks added</p>
                  <p className="text-[10px] text-slate-500 mt-1">Bookmark active pages to navigate quickly.</p>
                </div>
              ) : (
                localBookmarks.map((pageNum) => (
                  <button
                    key={pageNum}
                    onClick={() => handleJumpToPage(pageNum)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors bg-slate-800 hover:bg-brand-500/20 hover:text-brand-400 text-slate-300"
                  >
                    <span>Page {pageNum}</span>
                    <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                  </button>
                ))
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Reader Page Navigation Footer */}
      <footer className="z-20 flex flex-col items-center gap-3 px-6 py-3 bg-slate-900 border-t border-slate-800 shadow-lg text-slate-100 transition-colors duration-200">
        <div className="w-full max-w-xl flex items-center gap-4">
          
          {/* Previous Page button */}
          <button
            onClick={() => pageFlipRef.current?.turnToPrevPage()}
            disabled={currentPage === 1}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
            title="Previous Page"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Slide Navigation Progress */}
          <div className="flex-1 flex items-center gap-3">
            <input
              type="range"
              min="1"
              max={totalPages}
              value={sliderValue}
              onChange={(e) => setSliderValue(Number(e.target.value))}
              onMouseUp={() => handleJumpToPage(sliderValue)}
              onTouchEnd={() => handleJumpToPage(sliderValue)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleJumpToPage(sliderValue);
                }
              }}
              className="flex-1 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500 focus:outline-none"
            />
            <span className="text-xs font-semibold text-slate-300 tabular-nums select-none min-w-[70px] text-center">
              {currentPage} / {totalPages}
            </span>
          </div>

          {/* Next Page button */}
          <button
            onClick={() => pageFlipRef.current?.turnToNextPage()}
            disabled={currentPage === totalPages}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-colors disabled:opacity-25 disabled:cursor-not-allowed"
            title="Next Page"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </footer>
    </div>
  );
}
