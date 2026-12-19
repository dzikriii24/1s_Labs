import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { SafeImage } from './SafeImage';
import type { ProductImage } from '../types/catalog';

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHoverZoom, setIsHoverZoom] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // Reset to first image if product changes
  useEffect(() => {
    setActiveIndex(0);
    setIsHoverZoom(false);
    setLightboxOpen(false);
    setLightboxZoomed(false);
  }, [productName, images.length]);

  const total = images.length;
  const current = images[activeIndex] ?? null;
  const hasMultiple = total > 1;

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
    setLightboxZoomed(false);
  }, [total]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
    setLightboxZoomed(false);
  }, [total]);

  // Lightbox keyboard navigation & body scroll lock
  useEffect(() => {
    if (!lightboxOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setLightboxZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen, goPrev, goNext]);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current || !current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  return (
    <>
      <div className="space-y-3">
        {/* Main 3:4 Stage with Hover Pan-Zoom */}
        <div
          ref={stageRef}
          onMouseEnter={() => current && setIsHoverZoom(true)}
          onMouseLeave={() => setIsHoverZoom(false)}
          onMouseMove={handleMouseMove}
          onClick={() => current && setLightboxOpen(true)}
          role={current ? 'button' : undefined}
          tabIndex={current ? 0 : undefined}
          onKeyDown={(e) => {
            if (current && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              setLightboxOpen(true);
            }
          }}
          aria-label={current ? `Zoom or expand ${productName} image` : productName}
          className={`group relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8] ${
            current ? 'cursor-zoom-in' : ''
          }`}
        >
          <SafeImage
            key={current?.id ?? 'placeholder'}
            src={current?.image_url}
            alt={current?.alt_text || productName}
            fallbackLabel={productName}
            loading="eager"
            style={
              isHoverZoom
                ? { transformOrigin: `${origin.x}% ${origin.y}%` }
                : undefined
            }
            className={`h-full w-full object-cover transition-transform duration-200 ease-out ${
              isHoverZoom ? 'scale-[1.85]' : 'scale-100'
            }`}
          />

          {/* Top-left counter pill when multiple images exist */}
          {hasMultiple && (
            <span className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-[#EAEAEA] bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#171717] backdrop-blur-xs">
              {activeIndex + 1} / {total}
            </span>
          )}

          {/* Top-right expand / zoom trigger */}
          {current && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxOpen(true);
              }}
              aria-label="Open fullscreen zoom gallery"
              className="absolute right-3.5 top-3.5 flex h-8 items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white/90 px-2.5 text-[11px] font-medium text-[#171717] backdrop-blur-xs transition-all hover:border-[#171717] hover:bg-white"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Zoom</span>
            </button>
          )}

          {/* Prev / Next Controls */}
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAEAEA] bg-white/90 text-[#171717] shadow-xs backdrop-blur-xs transition-all hover:border-[#171717] hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAEAEA] bg-white/90 text-[#171717] shadow-xs backdrop-blur-xs transition-all hover:border-[#171717] hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        {/* Multi-image Thumbnail Strip */}
        {hasMultiple && (
          <div className="grid grid-cols-5 gap-2.5">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}`}
                aria-current={idx === activeIndex ? 'true' : undefined}
                className={`aspect-[3/4] overflow-hidden rounded-xl border bg-[#F8F8F8] transition-all ${
                  idx === activeIndex
                    ? 'border-[#171717] ring-1 ring-[#171717]'
                    : 'border-[#EAEAEA] opacity-70 hover:border-[#D4D4D4] hover:opacity-100'
                }`}
              >
                <SafeImage
                  src={img.image_url}
                  alt={img.alt_text || `${productName} ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxOpen && current && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/92 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${productName} fullscreen gallery`}
        >
          {/* Lightbox Top Bar */}
          <div className="flex items-center justify-between px-4 py-3.5 text-white sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{productName}</p>
              {hasMultiple && (
                <p className="text-xs text-white/60">
                  Image {activeIndex + 1} of {total}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomed((z) => !z)}
                aria-label={lightboxZoomed ? 'Zoom out' : 'Zoom in'}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 text-xs font-medium text-white transition-colors hover:bg-white/20"
              >
                {lightboxZoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                <span>{lightboxZoomed ? '1x' : '2x'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setLightboxZoomed(false);
                }}
                aria-label="Close gallery"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Lightbox Center Stage */}
          <div
            className="relative flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8"
            onClick={() => {
              if (!lightboxZoomed) setLightboxOpen(false);
            }}
          >
            {hasMultiple && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous image"
                className="fixed left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={current.image_url}
              alt={current.alt_text || productName}
              onClick={(e) => {
                e.stopPropagation();
                setLightboxZoomed((z) => !z);
              }}
              className={`rounded-xl bg-[#F8F8F8] object-contain transition-transform duration-300 ${
                lightboxZoomed
                  ? 'max-h-none max-w-none scale-150 cursor-zoom-out sm:scale-[1.75]'
                  : 'max-h-[75vh] max-w-full cursor-zoom-in'
              }`}
            />

            {hasMultiple && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next image"
                className="fixed right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Lightbox Bottom Thumbnails */}
          {hasMultiple && (
            <div className="flex items-center justify-center gap-2.5 overflow-x-auto px-4 pb-5 pt-2">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(idx);
                    setLightboxZoomed(false);
                  }}
                  className={`h-16 w-12 shrink-0 overflow-hidden rounded-lg border transition-all ${
                    idx === activeIndex
                      ? 'border-white ring-2 ring-white'
                      : 'border-white/25 opacity-55 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img.image_url}
                    alt={img.alt_text || `${productName} ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
