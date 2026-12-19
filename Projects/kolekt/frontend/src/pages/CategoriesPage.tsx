import { useCallback, useEffect, useState } from 'react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { CategoryCard } from '../components/CategoryCard';
import { ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { Category } from '../types/catalog';

export function CategoriesPage() {
  useSeo({
    title: 'Categories',
    description: 'Explore all product categories available on KOLEKT.',
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getCategories(controller.signal)
      .then((res) => setCategories(res.categories))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Unable to load categories.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Browse</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
          Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#737373]">
          Discover curated catalog categories starting with football jerseys and expanding across physical
          products.
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <ProductGridSkeleton count={4} />
      ) : categories.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <CategoryCard key={cat.id} category={cat} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No categories available"
          description="Product categories will appear here once configured in the catalog database."
        />
      )}
    </div>
  );
}

