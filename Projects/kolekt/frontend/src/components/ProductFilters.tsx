import { SlidersHorizontal, X } from 'lucide-react';
import type { CatalogFacets } from '../types/catalog';

export interface ActiveFilterState {
  q?: string;
  category?: string;
  brand?: string;
  club?: string;
  season?: string;
  type?: string;
  min_price?: string;
  max_price?: string;
  sort?: string;
}

interface ProductFiltersProps {
  values: ActiveFilterState;
  facets?: Partial<CatalogFacets>;
  onChange: (next: Partial<ActiveFilterState>) => void;
  onReset: () => void;
  showCategory?: boolean;
  showBrand?: boolean;
  showClub?: boolean;
  showSearch?: boolean;
  totalCount?: number;
}

export function ProductFilters({
  values,
  facets,
  onChange,
  onReset,
  showCategory = false,
  showBrand = false,
  showClub = false,
  showSearch = false,
  totalCount,
}: ProductFiltersProps) {
  const seasons = facets?.seasons ?? [];
  const productTypes = facets?.product_types ?? [];
  const hasPriceData =
    facets?.price_range?.min !== null &&
    facets?.price_range?.min !== undefined &&
    facets?.price_range?.max !== null &&
    facets?.price_range?.max !== undefined;

  const hasActiveFilters = Boolean(
    values.q ||
      values.category ||
      values.brand ||
      values.club ||
      values.season ||
      values.type ||
      values.min_price ||
      values.max_price
  );

  const selectClass =
    'h-9 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:border-[#D4D4D4] focus:border-[#171717] focus:outline-none sm:text-sm';

  return (
    <div className="mb-8 space-y-4 rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-[#525252]">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span>Filter &amp; Sort</span>
          {typeof totalCount === 'number' && (
            <span className="text-[#A3A3A3]">
              · {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#737373] transition-colors hover:bg-white hover:text-[#171717]"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}

          <select
            aria-label="Sort products"
            value={values.sort || 'newest'}
            onChange={(e) => onChange({ sort: e.target.value })}
            className={selectClass}
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A – Z</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {showSearch && (
          <input
            type="search"
            value={values.q || ''}
            onChange={(e) => onChange({ q: e.target.value })}
            placeholder="Filter by keyword..."
            aria-label="Filter by keyword"
            className="h-9 min-w-[180px] flex-1 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs text-[#171717] placeholder-[#737373] focus:border-[#171717] focus:outline-none sm:max-w-xs sm:text-sm"
          />
        )}

        {showCategory && facets?.categories && facets.categories.length > 0 && (
          <select
            aria-label="Filter by category"
            value={values.category || ''}
            onChange={(e) => onChange({ category: e.target.value })}
            className={selectClass}
          >
            <option value="">All Categories</option>
            {facets.categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        )}

        {showClub && facets?.clubs && facets.clubs.length > 0 && (
          <select
            aria-label="Filter by club or national team"
            value={values.club || ''}
            onChange={(e) => onChange({ club: e.target.value })}
            className={selectClass}
          >
            <option value="">All Clubs &amp; Teams</option>
            {facets.clubs.map((cl) => (
              <option key={cl.id} value={cl.slug}>
                {cl.name}
              </option>
            ))}
          </select>
        )}

        {showBrand && facets?.brands && facets.brands.length > 0 && (
          <select
            aria-label="Filter by brand"
            value={values.brand || ''}
            onChange={(e) => onChange({ brand: e.target.value })}
            className={selectClass}
          >
            <option value="">All Brands</option>
            {facets.brands.map((b) => (
              <option key={b.id} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        )}

        {seasons.length > 0 && (
          <select
            aria-label="Filter by season"
            value={values.season || ''}
            onChange={(e) => onChange({ season: e.target.value })}
            className={selectClass}
          >
            <option value="">All Seasons</option>
            {seasons.map((season) => (
              <option key={season} value={season}>
                {season}
              </option>
            ))}
          </select>
        )}

        {productTypes.length > 0 && (
          <select
            aria-label="Filter by jersey type"
            value={values.type || ''}
            onChange={(e) => onChange({ type: e.target.value })}
            className={selectClass}
          >
            <option value="">All Types</option>
            {productTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        )}

        {hasPriceData && (
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              min={0}
              value={values.min_price || ''}
              onChange={(e) => onChange({ min_price: e.target.value })}
              placeholder="Min price"
              aria-label="Minimum price"
              className="h-9 w-28 rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs text-[#171717] placeholder-[#737373] focus:border-[#171717] focus:outline-none"
            />
            <span className="text-xs text-[#A3A3A3]">–</span>
            <input
              type="number"
              min={0}
              value={values.max_price || ''}
              onChange={(e) => onChange({ max_price: e.target.value })}
              placeholder="Max price"
              aria-label="Maximum price"
              className="h-9 w-28 rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs text-[#171717] placeholder-[#737373] focus:border-[#171717] focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}

