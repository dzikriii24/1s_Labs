import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Loader2, Search, Tag, X } from 'lucide-react';
import { catalogApi } from '../services/api';
import { SafeImage } from './SafeImage';
import type { Brand, Category, Club, ProductSummary } from '../types/catalog';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const RECENT_KEY = 'kolekt_recent_searches_v1';
const QUICK_QUERIES = ['Manchester United', 'Real Madrid', 'Barcelona', 'Argentina', 'Away Jersey'];

function readRecentSearches(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string').slice(0, 5) : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string): string[] {
  const clean = term.trim();
  if (!clean) return readRecentSearches();
  const next = [clean, ...readRecentSearches().filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function SearchModal({ open, onClose }: SearchModalProps) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [recent, setRecent] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [suggestedClubs, setSuggestedClubs] = useState<
    Pick<Club, 'id' | 'name' | 'short_name' | 'slug' | 'logo_url' | 'entity_type'>[]
  >([]);
  const [suggestedCategories, setSuggestedCategories] = useState<Pick<Category, 'id' | 'name' | 'slug'>[]>([]);

  useEffect(() => {
    if (!open) return;
    setRecent(readRecentSearches());
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    const controller = new AbortController();

    const delay = trimmed === '' ? 0 : 180;
    const timeoutId = window.setTimeout(() => {
      setLoading(true);
      catalogApi
        .search(trimmed, controller.signal)
        .then((res) => {
          setProducts(res.products ?? []);
          setClubs(res.clubs ?? []);
          setCategories(res.categories ?? []);
          setBrands(res.brands ?? []);
          if (res.suggestions) {
            setSuggestedClubs(res.suggestions.clubs ?? []);
            setSuggestedCategories(res.suggestions.categories ?? []);
          }
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            setProducts([]);
            setClubs([]);
            setCategories([]);
            setBrands([]);
          }
        })
        .finally(() => setLoading(false));
    }, delay);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [open, query]);

  if (!open) return null;

  const trimmedQuery = query.trim();
  const hasResults = products.length > 0 || clubs.length > 0 || categories.length > 0 || brands.length > 0;

  const goToSearchPage = (term: string) => {
    const clean = term.trim();
    if (clean) {
      setRecent(saveRecentSearch(clean));
    }
    onClose();
    navigate(clean ? `/search?q=${encodeURIComponent(clean)}` : '/search');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    goToSearchPage(query);
  };

  const handleSelectItem = () => {
    if (trimmedQuery) {
      setRecent(saveRecentSearch(trimmedQuery));
    }
    onClose();
  };

  const clearRecent = () => {
    setRecent([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-4 sm:px-6 sm:pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Search KOLEKT catalog"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Modal Panel */}
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-2xl">
        {/* Search Input Header */}
        <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[#EAEAEA] px-4 py-3.5 sm:px-5">
          {loading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#737373]" />
          ) : (
            <Search className="h-4 w-4 shrink-0 text-[#737373]" />
          )}

          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search jerseys, clubs, national teams, or brands..."
            aria-label="Search catalog"
            className="min-w-0 flex-1 bg-transparent text-sm text-[#171717] placeholder-[#A3A3A3] focus:outline-none sm:text-[15px]"
          />

          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="rounded-md px-2 py-1 text-xs font-medium text-[#737373] transition-colors hover:bg-[#F8F8F8] hover:text-[#171717]"
            >
              Clear
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#737373] transition-colors hover:border-[#171717] hover:text-[#171717]"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5 sm:py-5">
          {!trimmedQuery ? (
            <div className="space-y-6">
              {/* Recent Searches */}
              {recent.length > 0 && (
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                      Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={clearRecent}
                      className="text-[11px] font-medium text-[#A3A3A3] transition-colors hover:text-[#171717]"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-white"
                      >
                        <Clock className="h-3 w-3 text-[#737373]" />
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Suggestions */}
              <div>
                <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                  Quick Searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_QUERIES.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-medium text-[#525252] transition-colors hover:border-[#171717] hover:text-[#171717]"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Popular Clubs */}
              {suggestedClubs.length > 0 && (
                <div>
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                      Popular Clubs
                    </span>
                    <Link
                      to="/clubs"
                      onClick={onClose}
                      className="text-[11px] font-medium text-[#737373] hover:text-[#171717]"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {suggestedClubs.map((club) => (
                      <Link
                        key={club.id}
                        to={`/clubs/${club.slug}`}
                        onClick={onClose}
                        className="flex items-center gap-2.5 rounded-xl border border-[#EAEAEA] bg-white p-2.5 transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8]"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center">
                          <SafeImage
                            src={club.logo_url ?? undefined}
                            alt={club.name}
                            fallbackLabel={club.short_name || club.name}
                            fallbackVariant="crest"
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <span className="truncate text-xs font-medium text-[#171717]">
                          {club.short_name || club.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories */}
              {suggestedCategories.length > 0 && (
                <div>
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                    Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suggestedCategories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.slug}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1.5 text-xs font-medium text-[#525252] transition-colors hover:border-[#171717] hover:bg-white hover:text-[#171717]"
                      >
                        <Tag className="h-3 w-3" />
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : !loading && !hasResults ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-[#171717]">
                No matches for &ldquo;{trimmedQuery}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#737373]">
                Try searching by club name, season (e.g. 2024/2025), or kit brand (Adidas, Nike, PUMA).
              </p>
              {suggestedClubs.length > 0 && (
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {suggestedClubs.slice(0, 4).map((c) => (
                    <Link
                      key={c.id}
                      to={`/clubs/${c.slug}`}
                      onClick={onClose}
                      className="rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                    >
                      {c.short_name || c.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {/* Clubs & National Teams */}
              {clubs.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                    Clubs &amp; National Teams
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {clubs.slice(0, 4).map((club) => (
                      <Link
                        key={club.id}
                        to={`/clubs/${club.slug}`}
                        onClick={handleSelectItem}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white px-3 py-2.5 transition-colors hover:border-[#D4D4D4] hover:bg-[#F8F8F8]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
                            <SafeImage
                              src={club.logo_url ?? undefined}
                              alt={club.name}
                              fallbackLabel={club.short_name || club.name}
                              fallbackVariant="crest"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#171717]">{club.name}</p>
                            <p className="truncate text-[11px] text-[#737373]">
                              {club.league || (club.entity_type === 'national_team' ? 'National Team' : 'Club')}
                              {club.product_count > 0 ? ` · ${club.product_count} jerseys` : ''}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#171717]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Products */}
              {products.length > 0 && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                    Jerseys &amp; Products ({products.length})
                  </p>
                  <div className="divide-y divide-[#EAEAEA] rounded-xl border border-[#EAEAEA] bg-white">
                    {products.slice(0, 6).map((item) => (
                      <Link
                        key={item.id}
                        to={`/product/${item.slug}`}
                        onClick={handleSelectItem}
                        className="group flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-[#F8F8F8]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="aspect-[3/4] w-10 shrink-0 overflow-hidden rounded-md border border-[#EAEAEA] bg-[#F8F8F8]">
                            <SafeImage
                              src={item.primary_image ?? undefined}
                              alt={item.name}
                              fallbackLabel={item.club?.short_name || item.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#171717]">{item.name}</p>
                            <p className="truncate text-xs text-[#737373]">
                              {[item.club?.name, item.season, item.product_type, item.brand?.name]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#A3A3A3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#171717]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories & Brands */}
              {(categories.length > 0 || brands.length > 0) && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
                    Categories &amp; Brands
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <Link
                        key={`cat-${cat.id}`}
                        to={`/category/${cat.slug}`}
                        onClick={handleSelectItem}
                        className="rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                      >
                        {cat.name}
                      </Link>
                    ))}
                    {brands.map((b) => (
                      <Link
                        key={`brand-${b.id}`}
                        to={`/brand/${b.slug}`}
                        onClick={handleSelectItem}
                        className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                      >
                        Brand: {b.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Bar */}
        <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#F8F8F8] px-4 py-2.5 text-[11px] text-[#737373] sm:px-5">
          {trimmedQuery ? (
            <button
              type="button"
              onClick={() => goToSearchPage(trimmedQuery)}
              className="inline-flex items-center gap-1.5 font-medium text-[#171717] hover:underline"
            >
              View all search results for &ldquo;{trimmedQuery}&rdquo;
              <ArrowRight className="h-3 w-3" />
            </button>
          ) : (
            <span>Type to search clubs, jerseys, seasons, or brands</span>
          )}
          <div className="hidden items-center gap-3 sm:flex">
            <span>
              <kbd className="rounded border border-[#DCDCDC] bg-white px-1.5 py-0.5 font-sans text-[10px] text-[#525252]">
                Enter
              </kbd>{' '}
              full results
            </span>
            <span>
              <kbd className="rounded border border-[#DCDCDC] bg-white px-1.5 py-0.5 font-sans text-[10px] text-[#525252]">
                Esc
              </kbd>{' '}
              close
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
