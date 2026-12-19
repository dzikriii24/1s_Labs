import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import { catalogApi } from '../services/api';
import { SafeImage } from './SafeImage';
import { formatPrice } from '../utils/format';
import type { Club, ProductSummary } from '../types/catalog';

interface CatalogSearchInputProps {
  value: string;
  onChange: (nextQuery: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function CatalogSearchInput({
  value,
  onChange,
  placeholder = 'Search jersey, club, or season...',
  ariaLabel = 'Search catalog',
  className = 'w-full lg:w-80',
}: CatalogSearchInputProps) {
  const [text, setText] = useState(value);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [quickProducts, setQuickProducts] = useState<ProductSummary[]>([]);
  const [quickClubs, setQuickClubs] = useState<Club[]>([]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(value);
  }, [value]);

  // Debounce query propagation to parent/URL
  useEffect(() => {
    const trimmed = text.trim();
    const timer = window.setTimeout(() => {
      if (trimmed !== value) {
        onChange(trimmed);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [text, value, onChange]);

  // Live Quick Jump autocomplete
  useEffect(() => {
    const trimmed = text.trim();
    if (!focused || !trimmed) {
      setQuickProducts([]);
      setQuickClubs([]);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      catalogApi
        .search(trimmed, controller.signal)
        .then((res) => {
          setQuickProducts(res.products ?? []);
          setQuickClubs(res.clubs ?? []);
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            setQuickProducts([]);
            setQuickClubs([]);
          }
        })
        .finally(() => setLoading(false));
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [text, focused]);

  // '/' keyboard shortcut & click-outside close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setFocused(false);
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const hasQuickMatches = quickProducts.length > 0 || quickClubs.length > 0;

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {loading ? (
        <Loader2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#737373]" />
      ) : (
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
      )}

      <input
        ref={inputRef}
        type="search"
        value={text}
        onFocus={() => setFocused(true)}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F8F8F8] pl-10 pr-14 text-sm text-[#171717] placeholder-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none"
      />

      {text ? (
        <button
          type="button"
          onClick={() => {
            setText('');
            onChange('');
            inputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#737373] hover:bg-[#EAEAEA] hover:text-[#171717]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[#E2E2E2] bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#737373] sm:inline-block">
          /
        </kbd>
      )}

      {focused && text.trim() && hasQuickMatches && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-xl">
          {quickClubs.length > 0 && (
            <div>
              <div className="border-b border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#737373]">
                Clubs &amp; Teams
              </div>
              <ul className="divide-y divide-[#EAEAEA]">
                {quickClubs.slice(0, 3).map((club) => (
                  <li key={club.id}>
                    <Link
                      to={`/clubs/${club.slug}`}
                      onClick={() => setFocused(false)}
                      className="group flex items-center justify-between gap-2.5 px-3.5 py-2 transition-colors hover:bg-[#F8F8F8]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <SafeImage
                          src={club.logo_url ?? undefined}
                          alt={club.name}
                          fallbackLabel={club.short_name || club.name}
                          fallbackVariant="crest"
                          className="h-5 w-5 shrink-0 object-contain"
                        />
                        <span className="truncate text-xs font-semibold text-[#171717]">
                          {club.name}
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3] group-hover:text-[#171717]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {quickProducts.length > 0 && (
            <div>
              <div className="border-y border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#737373] first:border-t-0">
                Quick Jump — Jerseys
              </div>
              <ul className="divide-y divide-[#EAEAEA]">
                {quickProducts.slice(0, 4).map((item) => {
                  const price = formatPrice(item.price, item.currency);
                  return (
                    <li key={item.id}>
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setFocused(false)}
                        className="group flex items-center justify-between gap-3 px-3.5 py-2 transition-colors hover:bg-[#F8F8F8]"
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span className="aspect-[3/4] w-8 shrink-0 overflow-hidden rounded-md border border-[#EAEAEA] bg-[#F8F8F8]">
                            <SafeImage
                              src={item.primary_image ?? undefined}
                              alt={item.name}
                              fallbackLabel={item.club?.short_name || item.name}
                              className="h-full w-full object-cover"
                            />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-semibold text-[#171717]">
                              {item.name}
                            </span>
                            <span className="block truncate text-[11px] text-[#737373]">
                              {price || item.season || item.product_type}
                            </span>
                          </span>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#171717]" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
