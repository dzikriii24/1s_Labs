import { useCallback, useEffect, useState } from 'react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { CollectionCard } from '../components/CollectionCard';
import { ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { Collection } from '../types/catalog';

export function CollectionsPage() {
  useSeo({
    title: 'Collections',
    description: 'Explore curated football jersey collections on KOLEKT.',
  });

  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getCollections(controller.signal)
      .then((res) => setCollections(res.collections))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Unable to load collections.');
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
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Curated</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
          Collections
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#737373]">
          Editorial selections grouping football jerseys by kit edition, silhouette, and competition.
        </p>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <ProductGridSkeleton count={4} />
      ) : collections.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No collections available"
          description="Curated collections will appear here once published."
        />
      )}
    </div>
  );
}

