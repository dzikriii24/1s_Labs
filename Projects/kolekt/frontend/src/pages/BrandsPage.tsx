import { useCallback, useEffect, useState } from 'react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { BrandCard } from '../components/BrandCard';
import { ClubGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { Brand } from '../types/catalog';

export function BrandsPage() {
  useSeo({
    title: 'Brands & Manufacturers',
    description: 'Explore all sportswear manufacturers and product brands featured on KOLEKT.',
  });

  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getBrands(controller.signal)
      .then((res) => setBrands(res.brands))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Unable to load brands.');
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
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Directory</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
          Brands &amp; Stores
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#737373]">
          Browse kit manufacturers and partner brands available in the KOLEKT digital catalog.
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <ClubGridSkeleton count={5} />
      ) : brands.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {brands.map((brand) => (
            <BrandCard key={brand.id} brand={brand} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No brands listed yet"
          description="Brands and kit manufacturers will appear here once configured."
        />
      )}
    </div>
  );
}

