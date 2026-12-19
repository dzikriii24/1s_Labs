import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { catalogApi } from '../services/api';
import { useCms } from '../contexts/SettingsContext';
import { useSeo } from '../hooks/useSeo';
import { ProductGrid } from '../components/ProductGrid';
import { ProductFilters, type ActiveFilterState } from '../components/ProductFilters';
import { buildUpdatedSearchParams, parseFilterParams } from '../utils/filterParams';
import { CatalogSearchInput } from '../components/CatalogSearchInput';
import { Pagination } from '../components/Pagination';
import { ProductGridSkeleton } from '../components/LoadingState';
import { ErrorState } from '../components/EmptyState';
import type { CatalogFacets, PaginationMeta, ProductSummary } from '../types/catalog';

export function ProductsPage() {
  const { catalogSettings, features, pages } = useCms();
  const pageMeta = pages.products;

  useSeo({
    title: pageMeta?.seo_title || pageMeta?.title || 'All Products',
    description:
      pageMeta?.seo_description ||
      'Browse all published products on KOLEKT with dynamic filtering and sorting.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: catalogSettings.products_per_page || 12,
    total: 0,
    total_pages: 0,
  });
  const [facets, setFacets] = useState<CatalogFacets | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const perPage = catalogSettings.products_per_page || 12;
  const defaultSort = catalogSettings.default_sort || 'newest';

  const filters = parseFilterParams(searchParams, defaultSort);
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const updateParams = useCallback(
    (patch: Partial<ActiveFilterState> & { page?: number }) => {
      setSearchParams(buildUpdatedSearchParams(searchParams, patch), { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const resetFilters = () => setSearchParams({}, { replace: true });

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getProducts({ ...filters, page, limit: perPage }, controller.signal)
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
  }, [searchParams.toString(), perPage, defaultSort]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  const showSearch = features.search_enabled !== false && catalogSettings.show_search !== false;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">
            {(pageMeta?.layout_settings?.eyebrow as string) || 'Catalog'}
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            {pageMeta?.title || 'All Products'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#737373]">
            {pageMeta?.description ||
              'Explore all published products across categories, collections, and brands.'}
          </p>
        </div>

        {showSearch && (
          <CatalogSearchInput
            value={filters.q || ''}
            onChange={(q) => updateParams({ q })}
            placeholder={(pageMeta?.layout_settings?.search_placeholder as string) || 'Search products, brands, or collections...'}
            ariaLabel="Search catalog products"
          />
        )}
      </div>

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
