import { useCallback, useEffect, useMemo, useState } from 'react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { CollectionCard } from '../components/CollectionCard';
import { ProductGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { Collection } from '../types/catalog';

export function CollectionsPage() {
  useSeo({
    title: 'Collections',
    description: 'Explore curated product collections and groupings on KOLEKT.',
  });

  const [collections, setCollections] = useState<Collection[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('curated_or_all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getCollections({}, controller.signal)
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

  const collectionTypes = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of collections) {
      const t = c.collection_type || 'curated';
      counts.set(t, (counts.get(t) || 0) + 1);
    }
    return Array.from(counts.entries());
  }, [collections]);

  const visibleCollections = useMemo(() => {
    if (typeFilter === 'all') return collections;
    if (typeFilter === 'curated_or_all') {
      const curated = collections.filter(
        (c) => (c.collection_type || 'curated') !== 'football_club' && c.collection_type !== 'national_team'
      );
      return curated.length > 0 ? curated : collections;
    }
    return collections.filter((c) => (c.collection_type || 'curated') === typeFilter);
  }, [collections, typeFilter]);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Curated</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Collections
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#737373]">
            Curated product groupings organized by theme, line, edition, or brand series.
          </p>
        </div>

        {collectionTypes.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setTypeFilter('curated_or_all')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                typeFilter === 'curated_or_all'
                  ? 'bg-[#171717] text-white'
                  : 'border border-[#EAEAEA] bg-white text-[#525252] hover:text-[#171717]'
              }`}
            >
              Featured Collections
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                typeFilter === 'all'
                  ? 'bg-[#171717] text-white'
                  : 'border border-[#EAEAEA] bg-white text-[#525252] hover:text-[#171717]'
              }`}
            >
              All ({collections.length})
            </button>
            {collectionTypes.map(([t, cnt]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                  typeFilter === t
                    ? 'bg-[#171717] text-white'
                    : 'border border-[#EAEAEA] bg-white text-[#525252] hover:text-[#171717]'
                }`}
              >
                {t.replace(/_/g, ' ')} ({cnt})
              </button>
            ))}
          </div>
        )}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <ProductGridSkeleton count={4} />
      ) : visibleCollections.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCollections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No collections available"
          description="Published collections will appear here once configured."
        />
      )}
    </div>
  );
}
