import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpDown, Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { catalogApi } from '../services/api';
import { useSeo } from '../hooks/useSeo';
import { ClubCard } from '../components/ClubCard';
import { SafeImage } from '../components/SafeImage';
import { ClubGridSkeleton } from '../components/LoadingState';
import { ErrorState } from '../components/EmptyState';
import type { Club } from '../types/catalog';

type ClubTab = 'all' | 'club' | 'national_team';
type ClubSort = 'featured' | 'most_jerseys' | 'name_asc' | 'name_desc';

interface FacetOption {
  value: string;
  label: string;
  count: number;
}

function ClubFacetPopover({
  label,
  allLabel,
  value,
  options,
  onSelect,
  searchable = false,
}: {
  label: string;
  allLabel: string;
  value: string;
  options: FacetOption[];
  onSelect: (val: string) => void;
  searchable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setQ('');
  }, [open]);

  const filteredOpts = useMemo(() => {
    const clean = q.trim().toLowerCase();
    if (!clean) return options;
    return options.filter((o) => o.label.toLowerCase().includes(clean));
  }, [options, q]);

  const isSelected = Boolean(value);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-all ${
          isSelected
            ? 'border-[#171717] bg-[#171717] text-white'
            : open
              ? 'border-[#171717] bg-white text-[#171717]'
              : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4] hover:text-[#171717]'
        }`}
      >
        <span className="max-w-[150px] truncate">{isSelected ? `${label}: ${value}` : label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isSelected ? 'text-white/80' : 'text-[#A3A3A3]'}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-2 w-60 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white shadow-lg">
          {searchable && (
            <div className="border-b border-[#EAEAEA] p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder={`Search ${label.toLowerCase()}...`}
                  autoFocus
                  className="h-8 w-full rounded-lg bg-[#F8F8F8] pl-8 pr-2.5 text-xs text-[#171717] placeholder-[#A3A3A3] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto p-1.5">
            {!q.trim() && (
              <button
                type="button"
                onClick={() => {
                  onSelect('');
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                  !value
                    ? 'bg-[#F8F8F8] font-semibold text-[#171717]'
                    : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                }`}
              >
                <span>{allLabel}</span>
                {!value && <Check className="h-3.5 w-3.5 text-[#171717]" />}
              </button>
            )}

            {filteredOpts.length > 0 ? (
              filteredOpts.map((opt) => {
                const active = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSelect(active ? '' : opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'bg-[#F8F8F8] font-semibold text-[#171717]'
                        : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      <span className="text-[11px] font-normal text-[#A3A3A3]">{opt.count}</span>
                      {active && <Check className="h-3.5 w-3.5 text-[#171717]" />}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-3 py-4 text-center text-xs text-[#A3A3A3]">No matches found</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const SORT_LABELS: Record<ClubSort, string> = {
  featured: 'Default Order',
  most_jerseys: 'Most Jerseys',
  name_asc: 'Name: A – Z',
  name_desc: 'Name: Z – A',
};

export function ClubsPage() {
  useSeo({
    title: 'Clubs & National Teams',
    description: 'Explore football jersey collections from international clubs and national teams on KOLEKT.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('type') as ClubTab) || 'all';
  const leagueFilter = searchParams.get('league') || '';
  const countryFilter = searchParams.get('country') || '';
  const availableOnly = searchParams.get('available') === '1';
  const sort = (searchParams.get('sort') as ClubSort) || 'featured';
  const query = searchParams.get('q') || '';

  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const sortRef = useRef<HTMLDivElement>(null);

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

  // Keyboard shortcut '/' to focus club search & click-outside handling
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSortOpen(false);
        setSearchFocused(false);
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false);
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onOutside);
    };
  }, []);

  const updateParams = (patch: Record<string, string>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (!v) next.delete(k);
      else next.set(k, v);
    });
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => setSearchParams({}, { replace: true });

  // Dynamic facets scoped by active tab
  const tabScopedClubs = useMemo(
    () => clubs.filter((c) => activeTab === 'all' || c.entity_type === activeTab),
    [clubs, activeTab]
  );

  const leagueOptions = useMemo<FacetOption[]>(() => {
    const counts = new Map<string, number>();
    for (const c of tabScopedClubs) {
      if (c.league) counts.set(c.league, (counts.get(c.league) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [tabScopedClubs]);

  const countryOptions = useMemo<FacetOption[]>(() => {
    const counts = new Map<string, number>();
    for (const c of tabScopedClubs) {
      if (c.country) counts.set(c.country, (counts.get(c.country) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([value, count]) => ({ value, label: value, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [tabScopedClubs]);

  // Quick autocomplete suggestions when typing in search box
  const instantMatches = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return [];
    return clubs
      .filter(
        (c) =>
          c.name.toLowerCase().includes(clean) ||
          (c.short_name?.toLowerCase().includes(clean) ?? false) ||
          (c.league?.toLowerCase().includes(clean) ?? false) ||
          (c.country?.toLowerCase().includes(clean) ?? false)
      )
      .slice(0, 6);
  }, [clubs, query]);

  // Main filtered + sorted list
  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    const list = tabScopedClubs.filter((c) => {
      if (leagueFilter && c.league !== leagueFilter) return false;
      if (countryFilter && c.country !== countryFilter) return false;
      if (availableOnly && c.product_count <= 0) return false;
      if (!clean) return true;
      return (
        c.name.toLowerCase().includes(clean) ||
        (c.short_name?.toLowerCase().includes(clean) ?? false) ||
        (c.league?.toLowerCase().includes(clean) ?? false) ||
        (c.country?.toLowerCase().includes(clean) ?? false)
      );
    });

    if (sort === 'most_jerseys') {
      return [...list].sort((a, b) => b.product_count - a.product_count || a.name.localeCompare(b.name));
    }
    if (sort === 'name_asc') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === 'name_desc') {
      return [...list].sort((a, b) => b.name.localeCompare(a.name));
    }
    return list;
  }, [tabScopedClubs, leagueFilter, countryFilter, availableOnly, query, sort]);

  const clubCount = clubs.filter((c) => c.entity_type === 'club').length;
  const nationalCount = clubs.filter((c) => c.entity_type === 'national_team').length;

  const activeChips: { key: string; label: string; clear: () => void }[] = [];
  if (query.trim()) {
    activeChips.push({ key: 'q', label: `"${query.trim()}"`, clear: () => updateParams({ q: '' }) });
  }
  if (leagueFilter) {
    activeChips.push({
      key: 'league',
      label: `League: ${leagueFilter}`,
      clear: () => updateParams({ league: '' }),
    });
  }
  if (countryFilter) {
    activeChips.push({
      key: 'country',
      label: `Country: ${countryFilter}`,
      clear: () => updateParams({ country: '' }),
    });
  }
  if (availableOnly) {
    activeChips.push({
      key: 'available',
      label: 'Has Jerseys Only',
      clear: () => updateParams({ available: '' }),
    });
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#737373]">Directory</p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
            Clubs &amp; National Teams
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#737373]">
            Select any club or national federation to inspect its dedicated jersey collection.
          </p>
        </div>

        {/* Smart Search Input with Instant Autocomplete Dropdown */}
        <div ref={searchWrapRef} className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737373]" />
          <input
            ref={searchInputRef}
            type="search"
            value={query}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => updateParams({ q: e.target.value })}
            placeholder="Search club, league, or country..."
            aria-label="Search clubs, leagues, or countries"
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F8F8F8] pl-10 pr-14 text-sm text-[#171717] placeholder-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none"
          />

          {query ? (
            <button
              type="button"
              onClick={() => {
                updateParams({ q: '' });
                searchInputRef.current?.focus();
              }}
              aria-label="Clear club search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#737373] hover:bg-[#EAEAEA] hover:text-[#171717]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-[#E2E2E2] bg-white px-1.5 py-0.5 font-sans text-[10px] font-medium text-[#737373] sm:inline-block">
              /
            </kbd>
          )}

          {searchFocused && query.trim() && instantMatches.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white shadow-xl">
              <div className="border-b border-[#EAEAEA] bg-[#F8F8F8] px-3.5 py-2 text-[10px] font-semibold uppercase tracking-wider text-[#737373]">
                Quick Jump
              </div>
              <ul className="divide-y divide-[#EAEAEA]">
                {instantMatches.map((club) => (
                  <li key={club.id}>
                    <Link
                      to={`/clubs/${club.slug}`}
                      onClick={() => setSearchFocused(false)}
                      className="group flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-[#F8F8F8]"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <SafeImage
                          src={club.logo_url ?? undefined}
                          alt={club.name}
                          fallbackLabel={club.short_name || club.name}
                          fallbackVariant="crest"
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-[#171717]">
                            {club.name}
                          </span>
                          <span className="block truncate text-[11px] text-[#737373]">
                            {club.league || club.country}
                            {club.product_count > 0 ? ` · ${club.product_count} jerseys` : ''}
                          </span>
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3] transition-transform group-hover:translate-x-0.5 group-hover:text-[#171717]" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Unified Editorial Filter Bar */}
      <div className="mb-8 space-y-3 border-b border-[#EAEAEA] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Segmented Type Tabs */}
          <div
            role="tablist"
            aria-label="Entity type filter"
            className="inline-flex rounded-full border border-[#EAEAEA] bg-[#F8F8F8] p-1"
          >
            {[
              { key: 'all' as const, label: 'All', count: clubs.length },
              { key: 'club' as const, label: 'Football Clubs', count: clubCount },
              { key: 'national_team' as const, label: 'National Teams', count: nationalCount },
            ].map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => updateParams({ type: tab.key === 'all' ? '' : tab.key, league: '', country: '' })}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-[#171717] text-white shadow-xs'
                      : 'text-[#525252] hover:text-[#171717]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`text-[11px] ${active ? 'text-white/75' : 'text-[#A3A3A3]'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Controls: Mobile Filters Toggle, Result Count & Sort Popover */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 text-xs font-medium text-[#171717] sm:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeChips.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#171717] px-1 text-[10px] text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            <span className="hidden text-xs font-medium text-[#737373] sm:inline">
              {filtered.length} {filtered.length === 1 ? 'team' : 'teams'}
            </span>

            <div ref={sortRef} className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((prev) => !prev)}
                aria-expanded={sortOpen}
                aria-label="Sort clubs"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#D4D4D4]"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-[#737373]" />
                <span>{SORT_LABELS[sort]}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#A3A3A3] transition-transform duration-150 ${
                    sortOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {sortOpen && (
                <div className="absolute right-0 top-full z-30 mt-2 w-48 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white p-1.5 shadow-lg">
                  {(Object.keys(SORT_LABELS) as ClubSort[]).map((key) => {
                    const active = key === sort;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          updateParams({ sort: key === 'featured' ? '' : key });
                          setSortOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-[#F8F8F8] font-semibold text-[#171717]'
                            : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                        }`}
                      >
                        <span>{SORT_LABELS[key]}</span>
                        {active && <Check className="h-3.5 w-3.5 text-[#171717]" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Facet Filter Pills Row */}
        <div
          className={`${
            mobileFiltersOpen ? 'flex' : 'hidden sm:flex'
          } flex-wrap items-center gap-2 pt-1`}
        >
          {leagueOptions.length > 0 && (
            <ClubFacetPopover
              label="League"
              allLabel="All Leagues & Federations"
              value={leagueFilter}
              options={leagueOptions}
              onSelect={(val) => updateParams({ league: val })}
            />
          )}

          {countryOptions.length > 0 && (
            <ClubFacetPopover
              label="Country"
              allLabel="All Countries"
              value={countryFilter}
              options={countryOptions}
              searchable
              onSelect={(val) => updateParams({ country: val })}
            />
          )}

          <button
            type="button"
            onClick={() => updateParams({ available: availableOnly ? '' : '1' })}
            aria-pressed={availableOnly}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-all ${
              availableOnly
                ? 'border-[#171717] bg-[#171717] text-white'
                : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4] hover:text-[#171717]'
            }`}
          >
            {availableOnly && <Check className="h-3.5 w-3.5" />}
            <span>Has Jerseys Only</span>
          </button>
        </div>

        {/* Active Removable Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1 text-[11px] font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-white"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-[#737373]" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAll}
              className="px-2 py-1 text-[11px] font-medium text-[#737373] transition-colors hover:text-[#171717] hover:underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Results Grid */}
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
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[#171717]">No matching clubs or teams found</p>
          <p className="mt-1.5 max-w-md text-sm text-[#737373]">
            Try clearing your active filters or adjusting your search query.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-5 rounded-lg bg-[#171717] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#333333]"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
}
