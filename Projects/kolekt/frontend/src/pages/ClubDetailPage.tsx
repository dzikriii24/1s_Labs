import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight, Shirt } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { SafeImage } from '../components/SafeImage';
import { ProductGrid } from '../components/ProductGrid';
import { ProductFilters, type ActiveFilterState } from '../components/ProductFilters';
import { Pagination } from '../components/Pagination';
import { PageLoadingState } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { Club, PaginationMeta, ProductSummary } from '../types/catalog';

export function ClubDetailPage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [club, setClub] = useState<Club | null>(null);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    total_pages: 0,
  });
  const [facets, setFacets] = useState<{
    seasons: string[];
    product_types: string[];
    price_range: { min: number | null; max: number | null };
  }>({ seasons: [], product_types: [], price_range: { min: null, max: null } });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: club ? `${club.name} Jerseys` : 'Club Collection',
    description: club?.description || 'Explore verified football jerseys by club on KOLEKT.',
  });

  const filters: ActiveFilterState = {
    season: searchParams.get('season') || '',
    type: searchParams.get('type') || '',
    sort: searchParams.get('sort') || 'newest',
  };
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const updateParams = (patch: Partial<ActiveFilterState> & { page?: number }) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === undefined || v === null || String(v).trim() === '') next.delete(k);
      else next.set(k, String(v).trim());
    });
    if (!('page' in patch)) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const load = useCallback(() => {
    if (!slug) return () => {};
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setNotFound(false);

    catalogApi
      .getClub(slug, { season: filters.season, type: filters.type, sort: filters.sort, page }, controller.signal)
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

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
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

      {/* Club Hero Header */}
      <section className="mb-10 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8]">
        {club.cover_image_url && (
          <div className="h-36 w-full overflow-hidden border-b border-[#EAEAEA] bg-[#EFECE6] sm:h-48">
            <SafeImage
              src={club.cover_image_url}
              alt={`${club.name} collection cover`}
              fallbackVariant="banner"
              className="h-full w-full object-cover opacity-90"
            />
          </div>
        )}

        <div className="flex flex-col items-start gap-5 px-6 py-7 sm:flex-row sm:items-center sm:px-8">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white p-3">
            <SafeImage
              src={club.logo_url ?? undefined}
              alt={`${club.name} logo`}
              fallbackLabel={club.short_name || club.name}
              fallbackVariant="crest"
              className="h-full w-full object-contain"
            />
          </div>

          <div className="flex-1">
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

          <div className="shrink-0 rounded-lg border border-[#EAEAEA] bg-white px-4 py-2.5 text-center">
            <div className="text-lg font-bold text-[#171717]">{club.product_count}</div>
            <div className="text-[11px] font-medium text-[#737373]">
              {club.product_count === 1 ? 'Jersey' : 'Jerseys'}
            </div>
          </div>
        </div>
      </section>

      {/* Filters (only shows seasons & types that exist in DB for this club) */}
      {(facets.seasons.length > 0 || facets.product_types.length > 0 || products.length > 0) && (
        <ProductFilters
          values={filters}
          facets={facets}
          onChange={updateParams}
          onReset={() => setSearchParams({}, { replace: true })}
          totalCount={pagination.total}
        />
      )}

      {/* Jersey Product Grid */}
      {products.length > 0 ? (
        <>
          <ProductGrid products={products} />
          <Pagination meta={pagination} onPageChange={(p) => updateParams({ page: p })} />
        </>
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

