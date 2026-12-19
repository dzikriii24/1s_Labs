import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { ProductGrid } from '../components/ProductGrid';
import { ProductFilters, type ActiveFilterState } from '../components/ProductFilters';
import { Pagination } from '../components/Pagination';
import { SafeImage } from '../components/SafeImage';
import { ProductGridSkeleton } from '../components/LoadingState';
import { ErrorState } from '../components/EmptyState';
import { formatPrice } from '../utils/format';
import type { CatalogFacets, Club, PaginationMeta, ProductSummary } from '../types/catalog';

export function ProductsPage() {
  useSeo({
    title: 'All Products',
    description: 'Browse all published football jerseys and catalog items on KOLEKT with filtering and sorting.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    total_pages: 0,
  });
  const [facets, setFacets] = useState<CatalogFacets | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Smart search header state (with Quick Jump autocomplete)
  const urlQuery = searchParams.get('q') || '';
  const [searchText, setSearchText] = useState(urlQuery);
  const [searchFocused, setSearchFocused] = useState(false);
  const [quickLoading, setQuickLoading] = useState(false);
  const [quickProducts, setQuickProducts] = useState<ProductSummary[]>([]);
  const [quickClubs, setQuickClubs] = useState<Club[]>([]);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearchText(urlQuery);
  }, [urlQuery]);

  const filters: ActiveFilterState = {
    q: urlQuery,
    entity_type: searchParams.get('entity_type') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    club: searchParams.get('club') || '',
    season: searchParams.get('season') || '',
    type: searchParams.get('type') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    sort: searchParams.get('sort') || 'newest',
  };
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const updateParams = useCallback(
    (patch: Partial<ActiveFilterState> & { page?: number }) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(patch).forEach(([k, v]) => {
        if (v === undefined || v === null || String(v).trim() === '') {
          next.delete(k);
        } else {
          next.set(k, String(v).trim());
        }
      });
      if (!('page' in patch)) {
        next.delete('page');
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const resetFilters = () => {
    setSearchText('');
    setSearchParams({}, { replace: true });
  };

  // Debounce live searchText -> URL query param `q` & Quick Jump autocomplete
  useEffect(() => {
    const trimmed = searchText.trim();
    const timer = window.setTimeout(() => {
      if (trimmed !== urlQuery) {
        updateParams({ q: trimmed });
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchText, urlQuery, updateParams]);

  useEffect(() => {
    const trimmed = searchText.trim();
    if (!searchFocused || !trimmed) {
      setQuickProducts([]);
      setQuickClubs([]);
      setQuickLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setQuickLoading(true);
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
        .finally(() => setQuickLoading(false));
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchText, searchFocused]);

  // '/' keyboard shortcut & click-outside close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getProducts({ ...filters, page, limit: 12 }, controller.signal)
      .then((res) => {
        setProducts(res.products);
        setPagination(res.pagination);
        setFacets(res.facets);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Unable to load products.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  const hasQuickMatches = quickProducts.length > 0 || quickClubs.length > 0;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Page Header with Smart Search Bar */}
      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Catalog</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            All Products
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#737373]">
            Explore all published products across football clubs, national teams, categories, and
            sportswear manufacturers.
          </p>
        </div>

        {/* Smart Search Input with Quick Jump Autocomplete */}
        <div ref={searchWrapRef} className="relative w-full lg:w-80">
          {quickLoading ? (
            <Loader2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#737373]" />
          ) : (
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
          )}

          <input
            ref={searchInputRef}
            type="search"
            value={searchText}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search jersey, club, or season..."
            aria-label="Search jerseys, clubs, or seasons"
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F8F8F8] pl-10 pr-14 text-sm text-[#171717] placeholder-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none"
          />

          {searchText ? (
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                updateParams({ q: '' });
                searchInputRef.current?.focus();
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

          {searchFocused && searchText.trim() && hasQuickMatches && (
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
                          onClick={() => setSearchFocused(false)}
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
                            onClick={() => setSearchFocused(false)}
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
      </div>

      {/* Unified Filter Bar matching ClubsPage */}
      <ProductFilters
        values={filters}
        facets={facets}
        onChange={updateParams}
        onReset={resetFilters}
        showEntityTabs
        showCategory
        showClub
        showBrand
        totalCount={pagination.total}
      />

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length > 0 ? (
        <>
          <ProductGrid products={products} />
          <Pagination meta={pagination} onPageChange={(p) => updateParams({ page: p })} />
        </>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#171717]">No matching products found</p>
          <p className="mt-1.5 max-w-md text-sm text-[#737373]">
            Try clearing your active filters or adjusting your search query.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-[#171717] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
