import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { ClubCard } from '../components/ClubCard';
import { ClubGridSkeleton } from '../components/LoadingState';
import { EmptyState, ErrorState } from '../components/EmptyState';
import type { Club } from '../types/catalog';

export function ClubsPage() {
  useSeo({
    title: 'Clubs & National Teams',
    description: 'Explore football jersey collections from international clubs and national teams on KOLEKT.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('type') as 'all' | 'club' | 'national_team') || 'all';
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    catalogApi
      .getClubs({}, controller.signal)
      .then((res) => setClubs(res.clubs))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message || 'Unable to load clubs.');
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const cancel = load();
    return cancel;
  }, [load]);

  const setTab = (tab: 'all' | 'club' | 'national_team') => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'all') next.delete('type');
    else next.set('type', tab);
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clubs.filter((c) => {
      if (activeTab !== 'all' && c.entity_type !== activeTab) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.short_name?.toLowerCase().includes(q) ?? false) ||
        (c.league?.toLowerCase().includes(q) ?? false) ||
        (c.country?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [clubs, activeTab, query]);

  const clubCount = clubs.filter((c) => c.entity_type === 'club').length;
  const nationalCount = clubs.filter((c) => c.entity_type === 'national_team').length;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Directory</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Clubs &amp; National Teams
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#737373]">
            Select any club or national federation to inspect its dedicated jersey collection.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter clubs or leagues..."
            aria-label="Filter clubs"
            className="h-10 w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] pl-9 pr-3 text-sm text-[#171717] placeholder-[#737373] focus:border-[#171717] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {[
          { key: 'all' as const, label: `All (${clubs.length})` },
          { key: 'club' as const, label: `Football Clubs (${clubCount})` },
          { key: 'national_team' as const, label: `National Teams (${nationalCount})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setTab(tab.key)}
            className={`rounded-lg border px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
              activeTab === tab.key
                ? 'border-[#171717] bg-[#171717] text-white'
                : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4] hover:text-[#171717]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : loading ? (
        <ClubGridSkeleton count={14} />
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {filtered.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching clubs found"
          description="Try clearing your search filter or switching tabs."
        />
      )}
    </div>
  );
}

