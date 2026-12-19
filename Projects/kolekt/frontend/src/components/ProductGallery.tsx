import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { isValidExternalUrl } from '../utils/format';
import type { ProductImage } from '../types/catalog';

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = images[activeIndex] ?? null;

  const hasMultiple = images.length > 1;

  const goPrev = () => {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F8F8F8]">
        <SafeImage
          key={current?.id ?? 'placeholder'}
          src={current?.image_url}
          alt={current?.alt_text || productName}
          fallbackLabel={productName}
          loading="eager"
          className="h-full w-full object-cover"
        />

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAEAEA] bg-white/90 text-[#171717] transition-colors hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAEAEA] bg-white/90 text-[#171717] transition-colors hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="grid grid-cols-5 gap-2.5">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View image ${idx + 1}`}
              className={`aspect-[3/4] overflow-hidden rounded-lg border bg-[#F8F8F8] transition-all ${
                idx === activeIndex
                  ? 'border-[#171717] ring-1 ring-[#171717]'
                  : 'border-[#EAEAEA] opacity-75 hover:opacity-100'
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

      {current && (current.attribution || current.source_platform || isValidExternalUrl(current.source_url)) && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-2 text-[11px] text-[#737373]">
          <span>
            {current.attribution ? `Image: ${current.attribution}` : 'Image reference'}
            {current.source_platform ? ` · ${current.source_platform}` : ''}
          </span>
          {isValidExternalUrl(current.source_url) && (
            <a
              href={current.source_url!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#171717] hover:underline"
            >
              Source
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

