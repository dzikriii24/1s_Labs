import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpDown, Check, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCms } from '../contexts/SettingsContext';
import { SafeImage } from './SafeImage';
import type { CatalogFacets } from '../types/catalog';

export interface ActiveFilterState {
  q?: string;
  entity_type?: string;
  category?: string;
  brand?: string;
  club?: string;
  collection?: string;
  season?: string;
  type?: string;
  min_price?: string;
  max_price?: string;
  attrs?: Record<string, string>;
  sort?: string;
}

interface ProductFiltersProps {
  values: ActiveFilterState;
  facets?: Partial<CatalogFacets>;
  onChange: (next: Partial<ActiveFilterState>) => void;
  onReset: () => void;
  showEntityTabs?: boolean;
  showCategory?: boolean;
  showBrand?: boolean;
  showClub?: boolean;
  showCollection?: boolean;
  showSearch?: boolean;
  totalCount?: number;
}

interface FilterOption {
  value: string;
  label: string;
  count?: number;
  logoUrl?: string | null;
}

interface PopoverSelectProps {
  label: string;
  allLabel: string;
  value: string;
  options: FilterOption[];
  onSelect: (val: string) => void;
  searchable?: boolean;
  align?: 'left' | 'right';
}

function PopoverSelect({
  label,
  allLabel,
  value,
  options,
  onSelect,
  searchable = false,
  align = 'left',
}: PopoverSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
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
    if (!open) setSearch('');
  }, [open]);

  const activeOption = options.find((o) => o.value === value);
  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, search]);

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
        {activeOption?.logoUrl && (
          <img
            src={activeOption.logoUrl}
            alt=""
            className="h-4 w-4 shrink-0 rounded-full bg-white object-contain p-0.5"
          />
        )}
        <span className="max-w-[160px] truncate">
          {isSelected ? `${label}: ${activeOption?.label ?? value}` : label}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isSelected ? 'text-white/80' : 'text-[#A3A3A3]'}`}
        />
      </button>

      {open && (
        <div
          className={`absolute top-full z-30 mt-2 w-64 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white shadow-lg ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {searchable && (
            <div className="border-b border-[#EAEAEA] p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${label.toLowerCase()}...`}
                  autoFocus
                  className="h-8 w-full rounded-lg bg-[#F8F8F8] pl-8 pr-2.5 text-xs text-[#171717] placeholder-[#A3A3A3] focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto p-1.5">
            {!search.trim() && (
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

            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const selected = opt.value === value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onSelect(selected ? '' : opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      selected
                        ? 'bg-[#F8F8F8] font-semibold text-[#171717]'
                        : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {opt.logoUrl !== undefined && (
                        <SafeImage
                          src={opt.logoUrl ?? undefined}
                          alt={opt.label}
                          fallbackLabel={opt.label}
                          fallbackVariant="crest"
                          className="h-4 w-4 shrink-0 object-contain"
                        />
                      )}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5">
                      {typeof opt.count === 'number' && (
                        <span className="text-[11px] font-normal text-[#A3A3A3]">{opt.count}</span>
                      )}
                      {selected && <Check className="h-3.5 w-3.5 text-[#171717]" />}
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

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A – Z' },
];

const PRICE_PRESETS = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under Rp 1.5M', min: '', max: '1500000' },
  { label: 'Rp 1.5M – 2M', min: '1500000', max: '2000000' },
];

export function ProductFilters({
  values,
  facets,
  onChange,
  onReset,
  showEntityTabs = false,
  showCategory = false,
  showBrand = false,
  showClub = false,
  showSearch = false,
  totalCount,
}: ProductFiltersProps) {
  const { catalogSettings, features } = useCms();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);

  const ef = catalogSettings.enabled_filters;
  const allowFilters = features.filters_enabled !== false && catalogSettings.show_filters !== false;
  const allowSorting = features.sorting_enabled !== false && catalogSettings.show_sorting !== false;

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false);
      if (priceRef.current && !priceRef.current.contains(e.target as Node)) setPriceOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSortOpen(false);
        setPriceOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, []);

  const seasons = facets?.seasons ?? [];
  const productTypes = facets?.product_types ?? [];
  const hasPriceData =
    facets?.price_range?.min !== null &&
    facets?.price_range?.min !== undefined &&
    facets?.price_range?.max !== null &&
    facets?.price_range?.max !== undefined;

  const categoryOptions: FilterOption[] = (facets?.categories ?? []).map((c) => ({
    value: c.slug,
    label: c.name,
    count: c.product_count,
  }));

  const clubOptions: FilterOption[] = (facets?.clubs ?? [])
    .filter((cl) => !values.entity_type || cl.entity_type === values.entity_type)
    .map((cl) => ({
      value: cl.slug,
      label: cl.name,
      count: cl.product_count,
      logoUrl: cl.logo_url ?? null,
    }));

  const brandOptions: FilterOption[] = (facets?.brands ?? []).map((b) => ({
    value: b.slug,
    label: b.name,
    count: b.product_count,
  }));

  const collectionOptions: FilterOption[] = (facets?.collections ?? []).map((col) => ({
    value: col.slug,
    label: col.name,
    count: col.product_count,
    logoUrl: col.logo_url ?? null,
  }));

  const dynamicAttrs = facets?.dynamic_attributes ?? [];
  const hasDynSeason = dynamicAttrs.some((d) => d.attr_key === 'season');
  const hasDynType = dynamicAttrs.some((d) => d.attr_key === 'product_type');

  const seasonOptions: FilterOption[] = !hasDynSeason ? seasons.map((s) => ({ value: s, label: s })) : [];
  const typeOptions: FilterOption[] = !hasDynType ? productTypes.map((t) => ({ value: t, label: t })) : [];

  // Entity type counts from club facets (only shown if clubs & national teams both exist)
  const allClubProdCount = (facets?.clubs ?? []).reduce((sum, c) => sum + c.product_count, 0);
  const clubProdCount = (facets?.clubs ?? [])
    .filter((c) => c.entity_type === 'club')
    .reduce((sum, c) => sum + c.product_count, 0);
  const nationalProdCount = (facets?.clubs ?? [])
    .filter((c) => c.entity_type === 'national_team')
    .reduce((sum, c) => sum + c.product_count, 0);

  // Build removable active filter chips
  const activeChips: { key: string; label: string; clearPatch: Partial<ActiveFilterState> }[] = [];
  if (values.q) activeChips.push({ key: 'q', label: `"${values.q}"`, clearPatch: { q: '' } });
  if (values.entity_type) {
    activeChips.push({
      key: 'entity_type',
      label: values.entity_type === 'national_team' ? 'National Teams' : 'Football Clubs',
      clearPatch: { entity_type: '', club: '' },
    });
  }
  if (values.category) {
    const label = categoryOptions.find((o) => o.value === values.category)?.label ?? values.category;
    activeChips.push({ key: 'category', label: `Category: ${label}`, clearPatch: { category: '' } });
  }
  if (values.collection) {
    const label = collectionOptions.find((o) => o.value === values.collection)?.label ?? values.collection;
    activeChips.push({ key: 'collection', label: `Collection: ${label}`, clearPatch: { collection: '' } });
  }
  if (values.club) {
    const label = (facets?.clubs ?? []).find((o) => o.slug === values.club)?.name ?? values.club;
    activeChips.push({ key: 'club', label: `Collection: ${label}`, clearPatch: { club: '' } });
  }
  if (values.brand) {
    const label = brandOptions.find((o) => o.value === values.brand)?.label ?? values.brand;
    activeChips.push({ key: 'brand', label: `Brand: ${label}`, clearPatch: { brand: '' } });
  }
  if (values.season) {
    activeChips.push({ key: 'season', label: `Season: ${values.season}`, clearPatch: { season: '' } });
  }
  if (values.type) {
    activeChips.push({ key: 'type', label: `Type: ${values.type}`, clearPatch: { type: '' } });
  }
  if (values.attrs) {
    Object.entries(values.attrs).forEach(([ak, av]) => {
      if (!av) return;
      const meta = dynamicAttrs.find((d) => d.attr_key === ak);
      const label = meta ? `${meta.name}: ${av}${meta.unit ? ` ${meta.unit}` : ''}` : `${ak}: ${av}`;
      activeChips.push({
        key: `attr_${ak}`,
        label,
        clearPatch: { attrs: { ...(values.attrs || {}), [ak]: '' } },
      });
    });
  }
  if (values.min_price || values.max_price) {
    const matchedPreset = PRICE_PRESETS.find(
      (p) => p.min === (values.min_price || '') && p.max === (values.max_price || '')
    );
    const range = matchedPreset
      ? matchedPreset.label
      : `${values.min_price ? `Rp ${Number(values.min_price).toLocaleString('id-ID')}` : '0'} – ${
          values.max_price ? `Rp ${Number(values.max_price).toLocaleString('id-ID')}` : '∞'
        }`;
    activeChips.push({
      key: 'min_price',
      label: `Price: ${range}`,
      clearPatch: { min_price: '', max_price: '' },
    });
  }

  const currentSort = SORT_OPTIONS.find((s) => s.value === (values.sort || catalogSettings.default_sort || 'newest')) ?? SORT_OPTIONS[0];
  const hasAnyFacet =
    allowFilters &&
    ((showCategory && ef.category !== false && categoryOptions.length > 0) ||
      (showClub && ef.club !== false && (clubOptions.length > 0 || collectionOptions.length > 0)) ||
      (showBrand && ef.brand !== false && brandOptions.length > 0) ||
      (ef.dynamic_attributes !== false && dynamicAttrs.length > 0) ||
      (ef.season !== false && seasonOptions.length > 0) ||
      (ef.product_type !== false && typeOptions.length > 0) ||
      (ef.price_range !== false && features.prices_enabled !== false && hasPriceData));

  const activeEntityType = values.entity_type || '';
  const hasPriceFilter = Boolean(values.min_price || values.max_price);

  if (!allowFilters && !allowSorting && !showSearch) {
    return null;
  }

  return (
    <div className="mb-8 space-y-3 border-b border-[#EAEAEA] pb-5">
      {/* Top Toolbar: Segmented Tabs or Search + Mobile Filter Toggle + Item Count + Sort Popover */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          {showEntityTabs && allowFilters && ef.entity_type !== false && clubProdCount > 0 && nationalProdCount > 0 && (
            <div
              role="tablist"
              aria-label="Filter by collection group"
              className="inline-flex rounded-full border border-[#EAEAEA] bg-[#F8F8F8] p-1"
            >
              {[
                { key: '', label: 'All Items', count: allClubProdCount },
                { key: 'club', label: 'Clubs', count: clubProdCount },
                { key: 'national_team', label: 'National Teams', count: nationalProdCount },
              ].map((tab) => {
                const active = activeEntityType === tab.key;
                return (
                  <button
                    key={tab.key || 'all'}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChange({ entity_type: tab.key, club: '' })}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      active
                        ? 'bg-[#171717] text-white shadow-xs'
                        : 'text-[#525252] hover:text-[#171717]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.count > 0 && (
                      <span className={`text-[11px] ${active ? 'text-white/75' : 'text-[#A3A3A3]'}`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {showSearch && !showEntityTabs && (
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
              <input
                type="search"
                value={values.q || ''}
                onChange={(e) => onChange({ q: e.target.value })}
                placeholder="Filter by keyword..."
                aria-label="Filter by keyword"
                className="h-9 w-full rounded-full border border-[#EAEAEA] bg-[#F8F8F8] pl-9 pr-8 text-xs text-[#171717] placeholder-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none sm:text-sm"
              />
              {values.q && (
                <button
                  type="button"
                  onClick={() => onChange({ q: '' })}
                  aria-label="Clear keyword"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-[#171717]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {hasAnyFacet && (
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
          )}

          {typeof totalCount === 'number' && (
            <span className="hidden text-xs font-medium text-[#737373] sm:inline">
              {totalCount} {totalCount === 1 ? 'product' : 'products'}
            </span>
          )}

          {/* Custom Sort Dropdown */}
          {allowSorting && (
          <div ref={sortRef} className="relative">
            <button
              type="button"
              onClick={() => setSortOpen((prev) => !prev)}
              aria-expanded={sortOpen}
              aria-label="Sort products"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 text-xs font-medium text-[#171717] transition-colors hover:border-[#D4D4D4]"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#737373]" />
              <span>{currentSort.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#A3A3A3] transition-transform duration-150 ${
                  sortOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {sortOpen && (
              <div className="absolute right-0 top-full z-30 mt-2 w-48 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white p-1.5 shadow-lg">
                {SORT_OPTIONS.map((opt) => {
                  const active = opt.value === currentSort.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onChange({ sort: opt.value });
                        setSortOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'bg-[#F8F8F8] font-semibold text-[#171717]'
                          : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {active && <Check className="h-3.5 w-3.5 text-[#171717]" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          )}
        </div>
      </div>

      {/* Filter Pills Row (Always visible on sm+, toggleable on mobile) */}
      {hasAnyFacet && (
        <div
          className={`${
            mobileFiltersOpen ? 'flex' : 'hidden sm:flex'
          } flex-wrap items-center gap-2 pt-1`}
        >
          {showCategory && ef.category !== false && categoryOptions.length > 0 && (
            <PopoverSelect
              label="Category"
              allLabel="All Categories"
              value={values.category || ''}
              options={categoryOptions}
              onSelect={(val) => onChange({ category: val })}
            />
          )}

          {showClub && ef.collections !== false && collectionOptions.length > 0 ? (
            <PopoverSelect
              label="Collection"
              allLabel="All Collections"
              value={values.collection || ''}
              options={collectionOptions}
              searchable
              onSelect={(val) => onChange({ collection: val })}
            />
          ) : (
            showClub && ef.club !== false && clubOptions.length > 0 && (
              <PopoverSelect
                label="Collection"
                allLabel="All Collections"
                value={values.club || ''}
                options={clubOptions}
                searchable
                onSelect={(val) => onChange({ club: val })}
              />
            )
          )}

          {showBrand && ef.brand !== false && brandOptions.length > 0 && (
            <PopoverSelect
              label="Brand"
              allLabel="All Brands"
              value={values.brand || ''}
              options={brandOptions}
              onSelect={(val) => onChange({ brand: val })}
            />
          )}

          {ef.dynamic_attributes !== false &&
            dynamicAttrs.map((attr) => {
              const currentVal =
                attr.attr_key === 'season'
                  ? values.season || values.attrs?.season || ''
                  : attr.attr_key === 'product_type'
                    ? values.type || values.attrs?.product_type || ''
                    : values.attrs?.[attr.attr_key] || '';
              return (
                <PopoverSelect
                  key={attr.attr_key}
                  label={attr.name}
                  allLabel={`All ${attr.name}`}
                  value={currentVal}
                  options={attr.values.map((v) => ({
                    value: v.value,
                    label: attr.unit ? `${v.value} ${attr.unit}` : v.value,
                    count: v.count,
                  }))}
                  searchable={attr.values.length > 8}
                  onSelect={(val) => {
                    if (attr.attr_key === 'season') {
                      onChange({ season: val });
                    } else if (attr.attr_key === 'product_type') {
                      onChange({ type: val });
                    } else {
                      onChange({
                        attrs: {
                          ...(values.attrs || {}),
                          [attr.attr_key]: val,
                        },
                      });
                    }
                  }}
                />
              );
            })}

          {ef.season !== false && seasonOptions.length > 0 && (
            <PopoverSelect
              label="Season"
              allLabel="All Seasons"
              value={values.season || ''}
              options={seasonOptions}
              onSelect={(val) => onChange({ season: val })}
            />
          )}

          {ef.product_type !== false && typeOptions.length > 0 && (
            <PopoverSelect
              label="Type"
              allLabel="All Types"
              value={values.type || ''}
              options={typeOptions}
              onSelect={(val) => onChange({ type: val })}
            />
          )}

          {ef.price_range !== false && features.prices_enabled !== false && hasPriceData && (
            <div ref={priceRef} className="relative">
              <button
                type="button"
                onClick={() => setPriceOpen((prev) => !prev)}
                aria-expanded={priceOpen}
                className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium transition-all ${
                  hasPriceFilter
                    ? 'border-[#171717] bg-[#171717] text-white'
                    : priceOpen
                      ? 'border-[#171717] bg-white text-[#171717]'
                      : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4] hover:text-[#171717]'
                }`}
              >
                <span>Price</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    priceOpen ? 'rotate-180' : ''
                  } ${hasPriceFilter ? 'text-white/80' : 'text-[#A3A3A3]'}`}
                />
              </button>

              {priceOpen && (
                <div className="absolute left-0 top-full z-30 mt-2 w-64 rounded-xl border border-[#EAEAEA] bg-white p-3 shadow-lg">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                    Quick Price Range
                  </p>
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {PRICE_PRESETS.map((preset) => {
                      const active =
                        (values.min_price || '') === preset.min &&
                        (values.max_price || '') === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            onChange({ min_price: preset.min, max_price: preset.max });
                            setPriceOpen(false);
                          }}
                          className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                            active
                              ? 'border-[#171717] bg-[#171717] text-white'
                              : 'border-[#EAEAEA] bg-[#F8F8F8] text-[#525252] hover:border-[#171717] hover:text-[#171717]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                    Custom (IDR)
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={values.min_price || ''}
                      onChange={(e) => onChange({ min_price: e.target.value })}
                      placeholder="Min"
                      aria-label="Minimum price"
                      className="h-8 w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 text-xs text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                    />
                    <span className="text-xs text-[#A3A3A3]">–</span>
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={values.max_price || ''}
                      onChange={(e) => onChange({ max_price: e.target.value })}
                      placeholder="Max"
                      aria-label="Maximum price"
                      className="h-8 w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 text-xs text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Active Removable Filter Chips */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clearPatch ? () => onChange(chip.clearPatch) : undefined}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#F8F8F8] px-3 py-1 text-[11px] font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-white"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3 text-[#737373]" />
            </button>
          ))}
          <button
            type="button"
            onClick={onReset}
            className="px-2 py-1 text-[11px] font-medium text-[#737373] transition-colors hover:text-[#171717] hover:underline"
          >
            Clear all
          </button>
        </div>
      )}
    </div>
  );
}
