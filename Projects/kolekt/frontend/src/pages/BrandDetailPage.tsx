import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight, ExternalLink } from 'lucide-react';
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
import { isValidExternalUrl } from '../utils/format';
import type { Brand, CatalogFacets, PaginationMeta, ProductSummary } from '../types/catalog';

export function BrandDetailPage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { catalogSettings, features } = useCms();

  const [brand, setBrand] = useState<Brand | null>(null);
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
    title: brand ? (brand.seo_title || brand.name) : 'Brand',
    description: brand?.seo_description || brand?.description || 'Explore brand products on KOLEKT.',
  });

  const filters: ActiveFilterState = {
    q: searchParams.get('q') || '',
    entity_type: searchParams.get('entity_type') || '',
    category: searchParams.get('category') || '',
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
      .getBrand(slug, { ...filters, page }, controller.signal)
      .then((res) => {
        setBrand(res.brand);
        setProducts(res.products);
        setPagination(res.pagination);
        setFacets(res.facets);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message || 'Unable to load brand.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, searchParams.toString()]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  if (loading && !brand) return <PageLoadingState />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Brand not found"
          description="The brand you requested could not be found."
          actionLabel="All Brands"
          actionTo="/brands"
        />
      </div>
    );
  }

  if (error || !brand) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={error || 'Unable to load brand.'} onRetry={load} />
      </div>
    );
  }

  const hasActiveFilter = Boolean(
    filters.q ||
      filters.entity_type ||
      filters.category ||
      filters.club ||
      filters.season ||
      filters.type ||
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
        <Link to="/brands" className="hover:text-[#171717]">
          Brands
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#171717]">{brand.name}</span>
      </nav>
      )}

      <section className="mb-8 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F8F8F8]">
        {brand.cover_image_url && (
          <div className="h-32 w-full overflow-hidden border-b border-[#EAEAEA] sm:h-44">
            <SafeImage
              src={brand.cover_image_url}
              alt={brand.name}
              fallbackVariant="banner"
              className="h-full w-full object-cover"
            />
          </div>
        )}
        <div className="flex flex-col items-start justify-between gap-5 px-6 py-6 sm:px-8 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            {brand.logo_url ? (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white p-2.5">
                <SafeImage
                  src={brand.logo_url}
                  alt={brand.name}
                  fallbackVariant="crest"
                  fallbackLabel={brand.name}
                  className="h-full w-full object-contain"
                />
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white text-base font-bold tracking-wider text-[#171717]">
                {brand.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              {brand.country && <p className="text-xs font-medium text-[#737373]">{brand.country}</p>}
              <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
                {brand.name}
              </h1>
              {brand.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#525252]">{brand.description}</p>
              )}
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
            {brand.product_count > 0 && (
              <CatalogSearchInput
                value={filters.q || ''}
                onChange={(q) => updateParams({ q })}
                placeholder={`Search ${brand.name} jerseys...`}
                ariaLabel={`Search ${brand.name} jerseys`}
                className="w-full sm:w-64"
              />
            )}

            {isValidExternalUrl(brand.website_url) && (
              <a
                href={brand.website_url!}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717]"
              >
                Official Website
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </section>

      {(brand.product_count > 0 || hasActiveFilter) && (
        <ProductFilters
          values={filters}
          facets={facets}
          onChange={updateParams}
          onReset={resetFilters}
          showEntityTabs={hasBothEntityTypes}
          showCategory={(facets?.categories?.length ?? 0) > 1}
          showClub
          totalCount={pagination.total}
        />
      )}

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length > 0 ? (
        <>
          <ProductGrid products={products} />
          <Pagination meta={pagination} onPageChange={(p) => updateParams({ page: p })} />
        </>
      ) : hasActiveFilter ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#171717]">No matching {brand.name} items found</p>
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
          title={`No ${brand.name} items published yet`}
          description={`Verified products by ${brand.name} will appear here as they are added to the catalog.`}
          actionLabel="Explore Clubs"
          actionTo="/clubs"
          secondaryLabel="All Brands"
          secondaryTo="/brands"
        />
      )}
    </div>
  );
}
