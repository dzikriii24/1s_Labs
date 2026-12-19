import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useCms } from '../contexts/SettingsContext';
import { useSeo } from '../hooks/useSeo';
import { ProductGrid } from '../components/ProductGrid';
import { ProductFilters, type ActiveFilterState } from '../components/ProductFilters';
import { CatalogSearchInput } from '../components/CatalogSearchInput';
import { Pagination } from '../components/Pagination';
import { PageLoadingState, ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { CatalogFacets, Collection, PaginationMeta, ProductSummary } from '../types/catalog';

export function CollectionDetailPage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { catalogSettings, features } = useCms();

  const [collection, setCollection] = useState<Collection | null>(null);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    total_pages: 0,
  });
  const [facets, setFacets] = useState<CatalogFacets | undefined>();
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useSeo({
    title: collection ? collection.name : 'Collection',
    description: collection?.description || 'Explore curated jersey collections on KOLEKT.',
  });

  const filters: ActiveFilterState = {
    q: searchParams.get('q') || '',
    entity_type: searchParams.get('entity_type') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    club: searchParams.get('club') || '',
    season: searchParams.get('season') || '',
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
      .getCollection(slug, { ...filters, page }, controller.signal)
      .then((res) => {
        setCollection(res.collection);
        setProducts(res.products);
        setPagination(res.pagination);
        setFacets(res.facets);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message || 'Unable to load collection.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, searchParams.toString()]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  if (loading && !collection) return <PageLoadingState />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Collection not found"
          description="The collection you requested does not exist."
          actionLabel="All Collections"
          actionTo="/collections"
        />
      </div>
    );
  }

  if (error || !collection) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={error || 'Unable to load collection.'} onRetry={load} />
      </div>
    );
  }

  const hasActiveFilter = Boolean(
    filters.q ||
      filters.entity_type ||
      filters.category ||
      filters.brand ||
      filters.club ||
      filters.season ||
      filters.min_price ||
      filters.max_price
  );

  const hasBothEntityTypes =
    (facets?.clubs ?? []).some((c) => c.entity_type === 'club') &&
    (facets?.clubs ?? []).some((c) => c.entity_type === 'national_team');

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {features.breadcrumbs_enabled !== false && catalogSettings.show_breadcrumbs !== false && (
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-[#737373]">
        <Link to="/" className="hover:text-[#171717]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/collections" className="hover:text-[#171717]">
          Collections
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#171717]">{collection.name}</span>
      </nav>
      )}

      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">
            {collection.subtitle || 'Collection'}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#737373]">{collection.description}</p>
          )}
        </div>

        <CatalogSearchInput
          value={filters.q || ''}
          onChange={(q) => updateParams({ q })}
          placeholder={`Search in ${collection.name}...`}
          ariaLabel={`Search in ${collection.name}`}
        />
      </div>

      <ProductFilters
        values={filters}
        facets={facets}
        onChange={updateParams}
        onReset={resetFilters}
        showEntityTabs={hasBothEntityTypes}
        showCategory={(facets?.categories?.length ?? 0) > 1}
        showClub
        showBrand
        totalCount={pagination.total}
      />

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length > 0 ? (
        <>
          <ProductGrid products={products} />
          <Pagination meta={pagination} onPageChange={(p) => updateParams({ page: p })} />
        </>
      ) : hasActiveFilter ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#171717]">No matching items found</p>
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
          title={`No items in ${collection.name} yet`}
          description="Verified jerseys belonging to this collection will appear here automatically once added."
          actionLabel="Explore Clubs"
          actionTo="/clubs"
          secondaryLabel="All Collections"
          secondaryTo="/collections"
        />
      )}
    </div>
  );
}
