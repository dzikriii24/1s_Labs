import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { ProductGrid } from '../components/ProductGrid';
import { ProductFilters, type ActiveFilterState } from '../components/ProductFilters';
import { Pagination } from '../components/Pagination';
import { PageLoadingState } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { CatalogFacets, Category, PaginationMeta, ProductSummary } from '../types/catalog';

export function CategoryDetailPage() {
  const { slug = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState<Category | null>(null);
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
    title: category ? category.name : 'Category',
    description: category?.description || 'Browse category items on KOLEKT.',
  });

  const filters: ActiveFilterState = {
    brand: searchParams.get('brand') || '',
    club: searchParams.get('club') || '',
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
      .getCategory(slug, { ...filters, page }, controller.signal)
      .then((res) => {
        setCategory(res.category);
        setProducts(res.products);
        setPagination(res.pagination);
        setFacets(res.facets);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (err.status === 404) setNotFound(true);
        else setError(err.message || 'Unable to load category.');
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, searchParams.toString()]);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  if (loading && !category) return <PageLoadingState />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Category not found"
          description="The category you requested does not exist."
          actionLabel="All Categories"
          actionTo="/categories"
        />
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={error || 'Unable to load category.'} onRetry={load} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-[#737373]">
        <Link to="/" className="hover:text-[#171717]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/categories" className="hover:text-[#171717]">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#171717]">{category.name}</span>
      </nav>

      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#EAEAEA] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">{category.name}</h1>
          {category.description && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#737373]">{category.description}</p>
          )}
        </div>
        <span className="text-xs font-medium text-[#737373]">
          {category.product_count} {category.product_count === 1 ? 'product' : 'products'}
        </span>
      </div>

      <ProductFilters
        values={filters}
        facets={facets}
        onChange={updateParams}
        onReset={() => setSearchParams({}, { replace: true })}
        showClub
        showBrand
        totalCount={pagination.total}
      />

      {products.length > 0 ? (
        <>
          <ProductGrid products={products} />
          <Pagination meta={pagination} onPageChange={(p) => updateParams({ page: p })} />
        </>
      ) : (
        <EmptyState
          title={`No products in ${category.name} yet`}
          description="Verified products assigned to this category will appear here automatically."
          actionLabel="Explore Clubs"
          actionTo="/clubs"
          secondaryLabel="All Categories"
          secondaryTo="/categories"
        />
      )}
    </div>
  );
}

