import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight, Shirt } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCms } from '../contexts/SettingsContext';
import { useSeo } from '../hooks/useSeo';
import { SafeImage } from '../components/SafeImage';
import { ProductGrid } from '../components/ProductGrid';
import { ProductFilters, type ActiveFilterState } from '../components/ProductFilters';
import { CatalogSearchInput } from '../components/CatalogSearchInput';
import { Pagination } from '../components/Pagination';
import { PageLoadingState, ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { CatalogFacets, Club, PaginationMeta, ProductSummary } from '../types/catalog';

export function ClubDetailPage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { catalogSettings, features } = useCms();

  const [club, setClub] = useState<Club | null>(null);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: catalogSettings.products_per_page || 12,
    total: 0,
    total_pages: 0,
  });
  const [facets, setFacets] = useState<CatalogFacets | undefined>();
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: club ? (club.seo_title || `${club.name} Jerseys`) : 'Club Collection',
    description: club?.seo_description || club?.description || 'Explore verified football jerseys by club on KOLEKT.',
  });

  const filters: ActiveFilterState = {
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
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
        if (v === undefined || v === null || String(v).trim() === '') next.delete(k);
        else next.set(k, String(v).trim());
      });
      if (!('page' in patch)) next.delete('page');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const resetFilters = () => setSearchParams({}, { replace: true });

  const load = useCallback(() => {
    if (!slug) return () => {};
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setNotFound(false);

    catalogApi
      .getClub(slug, { ...filters, page }, controller.signal)
      .then((res) => {
        setClub(res.club);
        setProducts(res.products);
        setPagination(res.pagination);
        setFacets(res.facets);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message || 'Unable to load club collection.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, searchParams.toString()]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  if (loading && !club) return <PageLoadingState />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Club not found"
          description="The club or national team collection you are looking for does not exist."
          actionLabel="View All Clubs"
          actionTo="/clubs"
          secondaryLabel="Back to Home"
          secondaryTo="/"
        />
      </div>
    );
  }

  if (error || !club) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={error || 'Unable to load club.'} onRetry={load} />
      </div>
    );
  }

  const isNational = club.entity_type === 'national_team';
  const hasActiveFilter = Boolean(
    filters.q ||
      filters.category ||
      filters.brand ||
      filters.season ||
      filters.type ||
      filters.min_price ||
      filters.max_price
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
      {features.breadcrumbs_enabled !== false && catalogSettings.show_breadcrumbs !== false && (
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-[#737373]">
        <Link to="/" className="hover:text-[#171717]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={isNational ? '/clubs?type=national_team' : '/clubs?type=club'} className="hover:text-[#171717]">
          {isNational ? 'National Teams' : 'Clubs'}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#171717]">{club.name}</span>
      </nav>
      )}

      {/* Club Hero Header */}
      <section className="mb-8 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8]">
        {club.cover_image_url && (
          <div className="h-32 w-full overflow-hidden border-b border-[#EAEAEA] bg-[#EFECE6] sm:h-44">
            <SafeImage
              src={club.cover_image_url}
              alt={`${club.name} collection cover`}
              fallbackVariant="banner"
              className="h-full w-full object-cover opacity-90"
            />
          </div>
        )}

        <div className="flex flex-col items-start justify-between gap-5 px-6 py-6 sm:px-8 lg:flex-row lg:items-center">
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white p-3">
              <SafeImage
                src={club.logo_url ?? undefined}
                alt={`${club.name} logo`}
                fallbackLabel={club.short_name || club.name}
                fallbackVariant="crest"
                className="h-full w-full object-contain"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#737373]">
                <span>{isNational ? 'National Team' : 'Football Club'}</span>
                {club.league && (
                  <>
                    <span>·</span>
                    <span>{club.league}</span>
                  </>
                )}
                {club.country && club.country !== club.name && (
                  <>
                    <span>·</span>
                    <span>{club.country}</span>
                  </>
                )}
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
                {club.name}
              </h1>
              {club.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#525252]">{club.description}</p>
              )}
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
            {club.product_count > 0 && (
              <CatalogSearchInput
                value={filters.q || ''}
                onChange={(q) => updateParams({ q })}
                placeholder={`Search ${club.short_name || club.name} jerseys...`}
                ariaLabel={`Search ${club.name} jerseys`}
                className="w-full sm:w-64"
              />
            )}
            <div className="shrink-0 rounded-xl border border-[#EAEAEA] bg-white px-4 py-2 text-center">
              <div className="text-lg font-bold text-[#171717]">{club.product_count}</div>
              <div className="text-[11px] font-medium text-[#737373]">
                {club.product_count === 1 ? 'Jersey' : 'Jerseys'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filters (only shows facets that exist in DB for this club) */}
      {(club.product_count > 0 || hasActiveFilter) && (
        <ProductFilters
          values={filters}
          facets={facets}
          onChange={updateParams}
          onReset={resetFilters}
          showCategory={(facets?.categories?.length ?? 0) > 1}
          showBrand={(facets?.brands?.length ?? 0) > 1}
          totalCount={pagination.total}
        />
      )}

      {/* Jersey Product Grid */}
      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : products.length > 0 ? (
        <>
          <ProductGrid products={products} />
          <Pagination meta={pagination} onPageChange={(p) => updateParams({ page: p })} />
        </>
      ) : hasActiveFilter ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#171717]">No matching {club.name} jerseys found</p>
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
      ) : (
        <EmptyState
          icon={<Shirt className="h-5 w-5 stroke-[1.5]" />}
          title={`No ${club.name} jerseys published yet`}
          description={`Verified ${club.name} jersey records—covering home, away, third, and retro editions—will appear here automatically once added with authorized product imagery.`}
          actionLabel="Explore Other Clubs"
          actionTo="/clubs"
          secondaryLabel="Browse All Collections"
          secondaryTo="/collections"
        />
      )}
    </div>
  );
}
