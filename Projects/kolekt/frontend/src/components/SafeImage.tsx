import { useState, type ImgHTMLAttributes } from 'react';
import { Shirt } from 'lucide-react';

interface SafeImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
  fallbackVariant?: 'product' | 'crest' | 'banner';
}

export function SafeImage({
  src,
  alt = '',
  className = '',
  fallbackLabel,
  fallbackVariant = 'product',
  ...rest
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    if (fallbackVariant === 'crest') {
      const initials = (fallbackLabel || alt || 'K')
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');
      return (
        <div
          className={`flex items-center justify-center rounded-lg bg-[#F3F3F3] text-sm font-semibold tracking-tight text-[#525252] ${className}`}
          aria-label={alt || fallbackLabel}
        >
          {initials || 'K'}
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#F8F8F8] text-[#A3A3A3] ${className}`}
        aria-label={alt || fallbackLabel || 'Image unavailable'}
      >
        <Shirt className="h-7 w-7 stroke-[1.4]" />
        {fallbackLabel && (
          <span className="max-w-[80%] truncate text-[11px] font-medium tracking-wide text-[#737373]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={rest.loading ?? 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
}

