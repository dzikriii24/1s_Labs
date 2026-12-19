import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  Plus,
  Search,
  SlidersHorizontal,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { adminApi } from '../api';
import type { AdminBrand, AdminCategory, AdminCollection, AdminProductRow } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  StatusBadge,
  useToast,
} from '../components/AdminUI';
import { formatPrice } from '../../utils/format';

interface PopoverOption {
  value: string;
  label: string;
  count?: number;
  logoUrl?: string | null;
}

function AdminPopoverFilter({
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
  options: PopoverOption[];
  onSelect: (val: string) => void;
  searchable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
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
    if (!open) setSearch('');
  }, [open]);

  const activeOpt = options.find((o) => o.value === value);
  const filteredOpts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, search]);

  const isSelected = Boolean(value);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all ${
          isSelected
            ? 'border-[#171717] bg-[#171717] text-white'
            : open
              ? 'border-[#171717] bg-white text-[#171717]'
              : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4] hover:text-[#171717]'
        }`}
      >
        <span className="max-w-[140px] truncate">{activeOpt ? activeOpt.label : label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          } ${isSelected ? 'text-white/80' : 'text-[#A3A3A3]'}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-1.5 w-60 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white shadow-lg">
          {searchable && (
            <div className="border-b border-[#EAEAEA] p-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Find ${label.toLowerCase()}...`}
                  className="h-8 w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] pl-8 pr-7 text-xs text-[#171717] placeholder-[#A3A3A3] focus:border-[#171717] focus:bg-white focus:outline-none"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear filter search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-[#171717]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto p-1.5">
            <button
              type="button"
              onClick={() => {
                onSelect('');
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                !isSelected
                  ? 'bg-[#F8F8F8] font-semibold text-[#171717]'
                  : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
              }`}
            >
              <span>{allLabel}</span>
              {!isSelected && <Check className="h-3.5 w-3.5 text-[#171717]" />}
            </button>

            {filteredOpts.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onSelect(active ? '' : opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    active
                      ? 'bg-[#F8F8F8] font-semibold text-[#171717]'
                      : 'text-[#525252] hover:bg-[#F8F8F8] hover:text-[#171717]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {opt.logoUrl && (
                      <img src={opt.logoUrl} alt="" className="h-4 w-4 shrink-0 object-contain" />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5">
                    {typeof opt.count === 'number' && (
                      <span className="text-[11px] text-[#A3A3A3]">{opt.count}</span>
                    )}
                    {active && <Check className="h-3.5 w-3.5 text-[#171717]" />}
                  </span>
                </button>
              );
            })}

            {filteredOpts.length === 0 && (
              <p className="px-2.5 py-3 text-center text-xs text-[#A3A3A3]">No matching option</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const SORT_OPTIONS = [
  { value: 'updated_desc', label: 'Recently Updated' },
  { value: 'newest', label: 'Newest Created' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const PRICE_PRESETS = [
  { label: 'Under 500rb', min: '', max: '500000' },
  { label: '500rb – 1jt', min: '500000', max: '1000000' },
  { label: '1jt – 2jt', min: '1000000', max: '2000000' },
  { label: 'Above 2jt', min: '2000000', max: '' },
];

export function ProductsAdminPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, total_pages: 0 });
  const [statusCounts, setStatusCounts] = useState({ all: 0, published: 0, draft: 0, archived: 0, featured: 0 });
  const [facets, setFacets] = useState<{
    availabilities: { value: string; count: number }[];
    dynamic_attributes: {
      attr_key: string;
      name: string;
      unit: string | null;
      values: { value: string; count: number }[];
    }[];
  }>({ availabilities: [], dynamic_attributes: [] });

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [brands, setBrands] = useState<AdminBrand[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkCatId, setBulkCatId] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<number[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ created: number; errors: string[] } | null>(null);
  const [showFiltersRow, setShowFiltersRow] = useState(true);
  const [sortOpen, setSortOpen] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const priceRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const q = searchParams.get('q') || '';
  const status = searchParams.get('status') || '';
  const featured = searchParams.get('featured') || '';
  const categoryId = searchParams.get('category_id') || '';
  const brandId = searchParams.get('brand_id') || '';
  const collectionId = searchParams.get('collection_id') || '';
  const stockStatus = searchParams.get('stock_status') || '';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const sort = searchParams.get('sort') || 'updated_desc';
  const page = Math.max(1, Number(searchParams.get('page') || 1));

  const attrFilters = useMemo(() => {
    const map: Record<string, string> = {};
    searchParams.forEach((v, k) => {
      const m = /^attr\[([a-z0-9_]+)\]$/i.exec(k);
      if (m && v.trim()) map[m[1]] = v.trim();
    });
    return map;
  }, [searchParams]);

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

  const updateParam = (patch: Record<string, string | Record<string, string>>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([k, v]) => {
      if (k === 'attrs' && v && typeof v === 'object') {
        Object.entries(v).forEach(([ak, av]) => {
          if (!av) next.delete(`attr[${ak}]`);
          else next.set(`attr[${ak}]`, av);
        });
        return;
      }
      if (!v || typeof v !== 'string') next.delete(k);
      else next.set(k, v);
    });
    if (!('page' in patch)) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => setSearchParams({}, { replace: true });

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getProducts({
        q,
        status,
        featured,
        category_id: categoryId,
        brand_id: brandId,
        collection_id: collectionId,
        stock_status: stockStatus,
        min_price: minPrice,
        max_price: maxPrice,
        attrs: attrFilters,
        sort,
        page,
        limit: 15,
      })
      .then((res) => {
        setProducts(res.products);
        setPagination(res.pagination);
        if (res.status_counts) setStatusCounts(res.status_counts);
        if (res.facets) setFacets(res.facets);
        setSelectedIds([]);
      })
      .catch((err) => toast(err.message || 'Failed to load products.', 'error'))
      .finally(() => setLoading(false));
  }, [
    q,
    status,
    featured,
    categoryId,
    brandId,
    collectionId,
    stockStatus,
    minPrice,
    maxPrice,
    attrFilters,
    sort,
    page,
    toast,
  ]);

  useEffect(() => {
    adminApi.getCategories().then((r) => setCategories(r.categories)).catch(() => {});
    adminApi.getBrands().then((r) => setBrands(r.brands)).catch(() => {});
    adminApi.getCollections().then((r) => setCollections(r.collections)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = window.setTimeout(load, 150);
    return () => window.clearTimeout(t);
  }, [load]);

  const toggleAll = () => {
    if (selectedIds.length === products.length) setSelectedIds([]);
    else setSelectedIds(products.map((p) => p.id));
  };

  const toggleOne = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const runBulk = async (action: string, catId?: number) => {
    if (selectedIds.length === 0) return;
    setBusy(true);
    try {
      const res = await adminApi.bulkProducts(selectedIds, action, catId);
      toast(`Updated ${res.affected} product(s).`);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Bulk action failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      if (confirmDelete.length === 1) {
        await adminApi.deleteProduct(confirmDelete[0]);
      } else {
        await adminApi.bulkProducts(confirmDelete, 'delete');
      }
      toast(`Deleted ${confirmDelete.length} product(s).`);
      setConfirmDelete(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDuplicate = async (id: number) => {
    try {
      await adminApi.duplicateProduct(id);
      toast('Product duplicated as draft.');
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Duplicate failed.', 'error');
    }
  };

  const handleCsvImport = async (file: File | undefined) => {
    if (!file) return;
    setImporting(true);
    setImportResult(null);
    try {
      const res = await adminApi.importProductsCsv(file);
      setImportResult({ created: res.created, errors: res.errors });
      toast(`Imported ${res.created} product(s).`);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Import failed.', 'error');
    } finally {
      setImporting(false);
    }
  };

  const activeChips: { key: string; label: string; onRemove: () => void }[] = [];
  if (q) activeChips.push({ key: 'q', label: `"${q}"`, onRemove: () => updateParam({ q: '' }) });
  if (status) activeChips.push({ key: 'status', label: `Status: ${status}`, onRemove: () => updateParam({ status: '' }) });
  if (featured === '1') activeChips.push({ key: 'featured', label: 'Featured Only', onRemove: () => updateParam({ featured: '' }) });
  if (categoryId) {
    const label = categories.find((c) => String(c.id) === categoryId)?.name || `#${categoryId}`;
    activeChips.push({ key: 'cat', label: `Category: ${label}`, onRemove: () => updateParam({ category_id: '' }) });
  }
  if (collectionId) {
    const label = collections.find((c) => String(c.id) === collectionId)?.name || `#${collectionId}`;
    activeChips.push({ key: 'col', label: `Collection: ${label}`, onRemove: () => updateParam({ collection_id: '' }) });
  }
  if (brandId) {
    const label = brands.find((b) => String(b.id) === brandId)?.name || `#${brandId}`;
    activeChips.push({ key: 'brand', label: `Brand: ${label}`, onRemove: () => updateParam({ brand_id: '' }) });
  }
  if (stockStatus) {
    activeChips.push({ key: 'stock', label: `Availability: ${stockStatus}`, onRemove: () => updateParam({ stock_status: '' }) });
  }
  if (minPrice || maxPrice) {
    const matched = PRICE_PRESETS.find((p) => p.min === minPrice && p.max === maxPrice);
    const range = matched
      ? matched.label
      : `${minPrice ? `Rp ${Number(minPrice).toLocaleString('id-ID')}` : '0'} – ${
          maxPrice ? `Rp ${Number(maxPrice).toLocaleString('id-ID')}` : '∞'
        }`;
    activeChips.push({
      key: 'price',
      label: `Price: ${range}`,
      onRemove: () => updateParam({ min_price: '', max_price: '' }),
    });
  }
  Object.entries(attrFilters).forEach(([ak, av]) => {
    const meta = facets.dynamic_attributes.find((d) => d.attr_key === ak);
    activeChips.push({
      key: `attr_${ak}`,
      label: `${meta?.name || ak}: ${av}${meta?.unit ? ` ${meta.unit}` : ''}`,
      onRemove: () => updateParam({ attrs: { [ak]: '' } }),
    });
  });

  const currentSort = SORT_OPTIONS.find((s) => s.value === sort) ?? SORT_OPTIONS[0];
  const hasPriceFilter = Boolean(minPrice || maxPrice);

  return (
    <div>
      <AdminPageHeader
        title="Products"
        description={`Manage all ${statusCounts.all || pagination.total} catalog products, dynamic attributes, variants, and publication status.`}
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                setImportResult(null);
                setImportOpen(true);
              }}
              className={btnSecondary}
            >
              <Upload className="h-3.5 w-3.5" />
              Import CSV
            </button>
            <a href="/api/admin/products/export" className={btnSecondary}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
            <Link to="/admin/products/new" className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Link>
          </>
        }
      />

      {/* Sleek Filter & Search Panel */}
      <div className="mb-5 space-y-3 rounded-2xl border border-[#EAEAEA] bg-white p-4">
        {/* Top Row: Segmented Status Tabs + Search Bar + Toggle + Sort */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Segmented Status Control */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Filter by status"
              className="inline-flex rounded-full border border-[#EAEAEA] bg-[#F8F8F8] p-1"
            >
              {[
                { key: '', label: 'All', count: statusCounts.all },
                { key: 'published', label: 'Published', count: statusCounts.published },
                { key: 'draft', label: 'Draft', count: statusCounts.draft },
                { key: 'archived', label: 'Archived', count: statusCounts.archived },
              ].map((t) => {
                const active = status === t.key;
                return (
                  <button
                    key={t.key || 'all'}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => updateParam({ status: t.key })}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                      active
                        ? 'bg-[#171717] text-white shadow-xs'
                        : 'text-[#525252] hover:text-[#171717]'
                    }`}
                  >
                    <span>{t.label}</span>
                    <span className={`text-[10px] ${active ? 'text-white/75' : 'text-[#A3A3A3]'}`}>
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => updateParam({ featured: featured === '1' ? '' : '1' })}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all ${
                featured === '1'
                  ? 'border-[#171717] bg-[#171717] text-white'
                  : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4] hover:text-[#171717]'
              }`}
            >
              <Star className="h-3 w-3" />
              <span>Featured</span>
              <span className={`text-[10px] ${featured === '1' ? 'text-white/75' : 'text-[#A3A3A3]'}`}>
                {statusCounts.featured}
              </span>
            </button>
          </div>

          {/* Search + Filters Toggle + Sort Popover */}
          <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A3A3A3]" />
              <input
                type="text"
                value={q}
                onChange={(e) => updateParam({ q: e.target.value })}
                placeholder="Search name, SKU, attribute, collection..."
                aria-label="Search products"
                className="h-8 w-full rounded-full border border-[#EAEAEA] bg-[#F8F8F8] pl-8 pr-8 text-xs text-[#171717] placeholder-[#737373] transition-colors focus:border-[#171717] focus:bg-white focus:outline-none"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => updateParam({ q: '' })}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A3A3A3] hover:text-[#171717]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowFiltersRow((p) => !p)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                showFiltersRow
                  ? 'border-[#171717] bg-[#F8F8F8] text-[#171717]'
                  : 'border-[#EAEAEA] bg-white text-[#525252] hover:border-[#D4D4D4]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
              {activeChips.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#171717] px-1 text-[10px] text-white">
                  {activeChips.length}
                </span>
              )}
            </button>

            <div ref={sortRef} className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((p) => !p)}
                aria-expanded={sortOpen}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 text-xs font-medium text-[#171717] transition-colors hover:border-[#D4D4D4]"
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
                <div className="absolute right-0 top-full z-40 mt-1.5 w-48 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white p-1.5 shadow-lg">
                  {SORT_OPTIONS.map((opt) => {
                    const active = opt.value === currentSort.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          updateParam({ sort: opt.value });
                          setSortOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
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
          </div>
        </div>

        {/* Pill Popover Filter Row */}
        {showFiltersRow && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#F0F0F0] pt-3">
            <AdminPopoverFilter
              label="Category"
              allLabel="All Categories"
              value={categoryId}
              searchable={categories.length > 5}
              options={categories.map((c) => ({
                value: String(c.id),
                label: c.name,
                count: c.product_count,
              }))}
              onSelect={(val) => updateParam({ category_id: val })}
            />

            <AdminPopoverFilter
              label="Collection"
              allLabel="All Collections"
              value={collectionId}
              searchable
              options={collections.map((col) => ({
                value: String(col.id),
                label: col.name,
                count: col.product_count,
                logoUrl: col.logo_url || col.image_url || null,
              }))}
              onSelect={(val) => updateParam({ collection_id: val })}
            />

            <AdminPopoverFilter
              label="Brand"
              allLabel="All Brands"
              value={brandId}
              searchable={brands.length > 5}
              options={brands.map((b) => ({
                value: String(b.id),
                label: b.name,
                count: b.product_count,
                logoUrl: b.logo_url || null,
              }))}
              onSelect={(val) => updateParam({ brand_id: val })}
            />

            {facets.availabilities.length > 0 && (
              <AdminPopoverFilter
                label="Availability"
                allLabel="All Stock Statuses"
                value={stockStatus}
                options={facets.availabilities.map((a) => ({
                  value: a.value,
                  label: a.value,
                  count: a.count,
                }))}
                onSelect={(val) => updateParam({ stock_status: val })}
              />
            )}

            {/* Dynamic Category Attribute Filters */}
            {facets.dynamic_attributes.map((da) => (
              <AdminPopoverFilter
                key={da.attr_key}
                label={da.name}
                allLabel={`All ${da.name}`}
                value={attrFilters[da.attr_key] || ''}
                searchable={da.values.length > 6}
                options={da.values.map((v) => ({
                  value: v.value,
                  label: da.unit ? `${v.value} ${da.unit}` : v.value,
                  count: v.count,
                }))}
                onSelect={(val) => updateParam({ attrs: { [da.attr_key]: val } })}
              />
            ))}

            {/* Price Range Popover */}
            <div ref={priceRef} className="relative">
              <button
                type="button"
                onClick={() => setPriceOpen((p) => !p)}
                aria-expanded={priceOpen}
                className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-all ${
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
                <div className="absolute left-0 top-full z-40 mt-1.5 w-64 rounded-xl border border-[#EAEAEA] bg-white p-3 shadow-lg">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
                    Quick Price Range
                  </p>
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    {PRICE_PRESETS.map((preset) => {
                      const active = minPrice === preset.min && maxPrice === preset.max;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            updateParam({ min_price: preset.min, max_price: preset.max });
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
                    Custom Range
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={minPrice}
                      onChange={(e) => updateParam({ min_price: e.target.value })}
                      placeholder="Min"
                      className="h-8 w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 text-xs text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                    />
                    <span className="text-xs text-[#A3A3A3]">–</span>
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={maxPrice}
                      onChange={(e) => updateParam({ max_price: e.target.value })}
                      placeholder="Max"
                      className="h-8 w-full rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 text-xs text-[#171717] focus:border-[#171717] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            <span className="ml-auto text-[11px] font-medium text-[#737373]">
              Showing {products.length} of {pagination.total} result(s)
            </span>
          </div>
        )}

        {/* Active Removable Filter Chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#F0F0F0] pt-2.5">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={chip.onRemove}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#F8F8F8] px-2.5 py-1 text-[11px] font-medium text-[#171717] transition-colors hover:border-[#171717] hover:bg-white"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-[#737373]" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetAll}
              className="px-2 py-1 text-[11px] font-medium text-[#737373] hover:text-[#171717] hover:underline"
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#171717] bg-[#171717] px-4 py-2.5 text-xs text-white">
          <span className="font-medium">{selectedIds.length} product(s) selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => runBulk('publish')}
              className="rounded-md bg-white/15 px-2.5 py-1 hover:bg-white/25"
            >
              Publish
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => runBulk('draft')}
              className="rounded-md bg-white/15 px-2.5 py-1 hover:bg-white/25"
            >
              Set Draft
            </button>
            <div className="flex items-center gap-1">
              <select
                value={bulkCatId}
                onChange={(e) => setBulkCatId(e.target.value)}
                className="h-7 rounded-md bg-white px-2 text-[11px] text-[#171717]"
              >
                <option value="">Move to category...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {bulkCatId && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runBulk('assign_category', Number(bulkCatId))}
                  className="rounded-md bg-white px-2.5 py-1 font-medium text-[#171717]"
                >
                  Apply
                </button>
              )}
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmDelete(selectedIds)}
              className="rounded-md bg-red-600 px-2.5 py-1 hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        {loading ? (
          <AdminLoading label="Loading products..." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={products.length > 0 && selectedIds.length === products.length}
                      onChange={toggleAll}
                      aria-label="Select all products"
                      className="rounded border-[#D4D4D4]"
                    />
                  </th>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Category / Collections</th>
                  <th className="px-3 py-3">Key Specs</th>
                  <th className="px-3 py-3">Price</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[#737373]">
                      <p className="font-medium text-[#171717]">No products match the current filters.</p>
                      {activeChips.length > 0 && (
                        <button
                          type="button"
                          onClick={resetAll}
                          className="mt-2 text-xs font-medium text-[#171717] underline"
                        >
                          Clear all filters
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleOne(p.id)}
                          aria-label={`Select ${p.name}`}
                          className="rounded border-[#D4D4D4]"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-9 shrink-0 overflow-hidden rounded border border-[#EAEAEA] bg-[#F8F8F8]">
                            {p.primary_image && (
                              <img src={p.primary_image} alt={p.name} className="h-full w-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <Link
                              to={`/admin/products/${p.id}`}
                              className="block max-w-[260px] truncate font-semibold text-[#171717] hover:underline"
                            >
                              {p.name}
                            </Link>
                            <p className="text-[11px] text-[#737373]">
                              {p.brand_name || 'No brand'}
                              {p.sku ? ` · ${p.sku}` : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[#525252]">
                        <p className="font-medium text-[#171717]">{p.category_name}</p>
                        {(p.collection_names || p.club_name) && (
                          <p className="max-w-[200px] truncate text-[11px] text-[#737373]">
                            {p.collection_names || p.club_name}
                          </p>
                        )}
                      </td>
                      <td className="px-3 py-3 text-[#525252]">
                        <p>{p.product_type || '—'}</p>
                        {p.season && <p className="text-[11px] text-[#737373]">{p.season}</p>}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-[#171717]">
                        {formatPrice(p.price, p.currency) || '—'}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          <StatusBadge
                            tone={p.status === 'published' ? 'green' : p.status === 'draft' ? 'amber' : 'neutral'}
                          >
                            {p.status}
                          </StatusBadge>
                          {p.is_featured && <StatusBadge tone="dark">Featured</StatusBadge>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <a
                            href={`/product/${p.slug}?preview=1`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Preview"
                            className="rounded-md p-1.5 text-[#737373] hover:bg-[#F3F3F3] hover:text-[#171717]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDuplicate(p.id)}
                            title="Duplicate"
                            className="rounded-md p-1.5 text-[#737373] hover:bg-[#F3F3F3] hover:text-[#171717]"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                          <Link to={`/admin/products/${p.id}`} className={`${btnSecondary} px-2.5 py-1`}>
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete([p.id])}
                            title="Delete"
                            className={`${btnDanger} px-2 py-1`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-between border-t border-[#EAEAEA] bg-[#F8F8F8] px-4 py-3 text-xs text-[#737373]">
            <span>
              Page {pagination.page} of {pagination.total_pages} ({pagination.total} items)
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParam({ page: String(pagination.page - 1) })}
                className={btnSecondary}
              >
                Previous
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.total_pages}
                onClick={() => updateParam({ page: String(pagination.page + 1) })}
                className={btnSecondary}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={confirmDelete !== null}
        title="Delete Product(s)"
        message={`Are you sure you want to permanently delete ${confirmDelete?.length ?? 0} product(s)? This removes associated images, attributes, and variants.`}
        confirmLabel="Delete Permanently"
        danger
        busy={busy}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* CSV Import Modal */}
      <AdminModal open={importOpen} title="Import Products from CSV" onClose={() => setImportOpen(false)} size="md">
        <p className="text-xs leading-relaxed text-[#525252]">
          Download the validated CSV template, fill in product rows using existing category, brand, and collection slugs, and upload below. Imported rows default to <strong>draft</strong> unless specified.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a href="/api/admin/products/import-template" className={btnSecondary}>
            <Download className="h-3.5 w-3.5" />
            Download CSV Template
          </a>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => handleCsvImport(e.target.files?.[0])}
          />
          <button type="button" disabled={importing} onClick={() => fileRef.current?.click()} className={btnPrimary}>
            <Upload className="h-3.5 w-3.5" />
            {importing ? 'Importing...' : 'Upload CSV File'}
          </button>
        </div>

        {importResult && (
          <div className="mt-4 rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-3 text-xs">
            <p className="font-semibold text-[#171717]">Created {importResult.created} product(s).</p>
            {importResult.errors.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-4 text-red-700">
                {importResult.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </AdminModal>
    </div>
  );
}
