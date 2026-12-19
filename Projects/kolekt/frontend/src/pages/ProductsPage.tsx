import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Shirt } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { ProductGrid } from '../components/ProductGrid';
import { ProductFilters, type ActiveFilterState } from '../components/ProductFilters';
import { Pagination } from '../components/Pagination';
import { ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { CatalogFacets, PaginationMeta, ProductSummary } from '../types/catalog';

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

  const filters: ActiveFilterState = {
    q: searchParams.get('q') || '',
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

  const updateParams = (patch: Partial<ActiveFilterState> & { page?: number }) => {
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
  };

  const resetFilters = () => setSearchParams({}, { replace: true });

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

  const hasActiveFilter = Boolean(
    filters.q ||
      filters.category ||
      filters.brand ||
      filters.club ||
      filters.season ||
      filters.type ||
      filters.min_price ||
      filters.max_price
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Catalog</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
          All Products
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#737373]">
          Explore all published products across football clubs, national teams, categories, and sportswear
          manufacturers.
        </p>
      </div>

      <ProductFilters
        values={filters}
        facets={facets}
        onChange={updateParams}
        onReset={resetFilters}
        showSearch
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
        <EmptyState
          icon={<Shirt className="h-5 w-5 stroke-[1.5]" />}
          title={hasActiveFilter ? 'No matching products found' : 'No published jerseys yet'}
          description={
            hasActiveFilter
              ? 'Try adjusting or resetting your active filters to broaden the catalog view.'
              : 'Verified jersey listings with authorized imagery will appear here automatically once added to the database.'
          }
          actionLabel={hasActiveFilter ? 'Explore Clubs' : 'Explore Football Clubs'}
          actionTo="/clubs"
          secondaryLabel="Browse Brands"
          secondaryTo="/brands"
        />
      )}
    </div>
  );
}

