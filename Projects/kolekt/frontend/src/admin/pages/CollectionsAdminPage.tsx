import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminCollection, AdminProductRow } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  FormField,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';
import { ImageUrlField } from '../components/MediaPickerModal';

const COLLECTION_TYPE_PRESETS = [
  { value: 'curated', label: 'Curated / Editorial' },
  { value: 'football_club', label: 'Football Club' },
  { value: 'national_team', label: 'National Team' },
  { value: 'seasonal', label: 'Seasonal Collection' },
  { value: 'limited_edition', label: 'Limited Edition' },
  { value: 'series', label: 'Product Series' },
];

const DISPLAY_STYLES = [
  { value: 'cards', label: 'Collection Cards' },
  { value: 'logo_grid', label: 'Logo Grid' },
  { value: 'image_grid', label: 'Image Grid' },
  { value: 'carousel', label: 'Horizontal Carousel' },
  { value: 'list', label: 'Simple List' },
];

const EMPTY_COL: Partial<AdminCollection> = {
  name: '',
  short_name: '',
  slug: '',
  collection_type: 'curated',
  subtitle: '',
  country: '',
  logo_url: '',
  image_url: '',
  description: '',
  filter_type: 'manual',
  filter_value: '',
  display_style: 'cards',
  is_featured: true,
  sort_order: 0,
  is_active: true,
  seo_title: '',
  seo_description: '',
  product_ids: [],
};

export function CollectionsAdminPage() {
  const { toast } = useToast();
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [allProducts, setAllProducts] = useState<AdminProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminCollection> | null>(null);
  const [delTarget, setDelTarget] = useState<AdminCollection | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getCollections()
      .then((res) => setCollections(res.collections))
      .catch((err) => toast(err.message || 'Failed to load collections.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
    adminApi
      .getProducts({ limit: 100 })
      .then((r) => setAllProducts(r.products))
      .catch(() => {});
  }, [load]);

  const distinctTypes = useMemo(() => {
    const map = new Map<string, number>();
    for (const col of collections) {
      const t = col.collection_type || 'curated';
      map.set(t, (map.get(t) || 0) + 1);
    }
    return Array.from(map.entries());
  }, [collections]);

  const filtered = useMemo(() => {
    return collections.filter((col) => {
      if (typeFilter !== 'all' && (col.collection_type || 'curated') !== typeFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${col.name} ${col.short_name || ''} ${col.subtitle || ''} ${col.country || ''} ${col.slug}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [collections, typeFilter, search]);

  const handleSave = async () => {
    if (!editing?.name?.trim()) return toast('Collection name is required.', 'error');
    setSaving(true);
    try {
      if (editing.id) await adminApi.updateCollection(editing.id, editing);
      else await adminApi.createCollection(editing);
      toast('Collection saved.');
      setEditing(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Collections"
        description="Universal product groupings — clubs, seasonal drops, fragrance lines, editions, or rule-based collections."
        actions={
          <button
            type="button"
            onClick={() => setEditing({ ...EMPTY_COL })}
            className={btnPrimary}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Collection
          </button>
        }
      />

      {/* Filter Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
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
          {distinctTypes.map(([t, count]) => (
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
              {t.replace(/_/g, ' ')} ({count})
            </button>
          ))}
        </div>

        <TextInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search collections..."
          className="max-w-xs"
        />
      </div>

      {loading ? (
        <AdminLoading />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Collection</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Rule</th>
                  <th className="px-3 py-3">Display</th>
                  <th className="px-3 py-3">Products</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filtered.map((col) => {
                  const thumb = col.logo_url || col.image_url;
                  return (
                    <tr key={col.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#F8F8F8] p-1">
                            {thumb && (
                              <img
                                src={thumb}
                                alt={col.name}
                                className="max-h-full max-w-full object-contain"
                              />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-[#171717]">{col.name}</p>
                            <p className="text-[11px] text-[#737373]">
                              {col.subtitle || col.country || col.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <StatusBadge tone="neutral">
                          {(col.collection_type || 'curated').replace(/_/g, ' ')}
                        </StatusBadge>
                      </td>
                      <td className="px-3 py-3 text-[#525252]">
                        {col.filter_type}
                        {col.filter_value ? `: ${col.filter_value}` : ''}
                      </td>
                      <td className="px-3 py-3 text-[#737373] capitalize">
                        {(col.display_style || 'cards').replace(/_/g, ' ')}
                      </td>
                      <td className="px-3 py-3 text-[#525252]">{col.product_count}</td>
                      <td className="px-3 py-3">
                        <StatusBadge tone={col.is_active ? 'green' : 'neutral'}>
                          {col.is_active ? 'Active' : 'Hidden'}
                        </StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing({ ...col })}
                            className={`${btnSecondary} px-2.5 py-1`}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDelTarget(col)}
                            className={`${btnDanger} px-2 py-1`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-10 text-center text-xs text-[#737373]">
                      No collections match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Collection Editor Modal */}
      <AdminModal
        open={Boolean(editing)}
        title={editing?.id ? `Edit Collection: ${editing.name}` : 'Create Collection'}
        onClose={() => setEditing(null)}
        size="xl"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" disabled={saving} onClick={handleSave} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Collection'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Collection Name" required>
                <TextInput
                  value={editing.name || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Summer Edition, Luxury Scents, Arsenal FC"
                />
              </FormField>
              <FormField label="Short Name (optional)">
                <TextInput
                  value={editing.short_name || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, short_name: e.target.value }))}
                />
              </FormField>
              <FormField label="Slug">
                <TextInput
                  value={editing.slug || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, slug: e.target.value }))}
                />
              </FormField>
              <FormField label="Collection Type" hint="Choose a preset or type your own (e.g. curated, fragrance_line, series)">
                <TextInput
                  list="kolekt-collection-types"
                  value={editing.collection_type || 'curated'}
                  onChange={(e) => setEditing((p) => ({ ...p, collection_type: e.target.value }))}
                />
                <datalist id="kolekt-collection-types">
                  {COLLECTION_TYPE_PRESETS.map((pt) => (
                    <option key={pt.value} value={pt.value}>{pt.label}</option>
                  ))}
                </datalist>
              </FormField>
              <FormField label="Subtitle / League / Group Note">
                <TextInput
                  value={editing.subtitle || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, subtitle: e.target.value }))}
                />
              </FormField>
              <FormField label="Country / Origin (optional)">
                <TextInput
                  value={editing.country || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, country: e.target.value }))}
                />
              </FormField>
              <FormField label="Public Display Style">
                <SelectInput
                  value={editing.display_style || 'cards'}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      display_style: e.target.value as AdminCollection['display_style'],
                    }))
                  }
                >
                  {DISPLAY_STYLES.map((st) => (
                    <option key={st.value} value={st.value}>{st.label}</option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Sort Order">
                <TextInput
                  type="number"
                  value={editing.sort_order ?? 0}
                  onChange={(e) => setEditing((p) => ({ ...p, sort_order: Number(e.target.value) }))}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ImageUrlField
                label="Logo / Emblem / Icon"
                value={editing.logo_url || ''}
                onChange={(url) => setEditing((p) => ({ ...p, logo_url: url }))}
              />
              <ImageUrlField
                label="Cover Image"
                value={editing.image_url || ''}
                onChange={(url) => setEditing((p) => ({ ...p, image_url: url }))}
              />
            </div>

            <FormField label="Description">
              <TextArea
                rows={2}
                value={editing.description || ''}
                onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Filter Rule">
                <SelectInput
                  value={editing.filter_type || 'manual'}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      filter_type: e.target.value as AdminCollection['filter_type'],
                    }))
                  }
                >
                  <option value="manual">Manual Product Assignment</option>
                  <option value="category">By Category Slug</option>
                  <option value="brand">By Brand Slug</option>
                  <option value="product_type">By Attribute: Product / Kit Type</option>
                  <option value="collection_type">By Collection Type</option>
                  <option value="entity_type">Legacy Entity Type</option>
                </SelectInput>
              </FormField>
              {editing.filter_type !== 'manual' && (
                <FormField label="Rule Match Value">
                  <TextInput
                    value={editing.filter_value || ''}
                    onChange={(e) => setEditing((p) => ({ ...p, filter_value: e.target.value }))}
                    placeholder="e.g. perfumes, nike, Home Jersey"
                  />
                </FormField>
              )}
            </div>

            {editing.filter_type === 'manual' && (
              <FormField label={`Assigned Products (${(editing.product_ids || []).length} selected)`}>
                <div className="max-h-52 space-y-1.5 overflow-y-auto rounded-xl border border-[#EAEAEA] p-3">
                  {allProducts.map((p) => (
                    <label key={p.id} className="flex items-center gap-2 text-xs text-[#171717]">
                      <input
                        type="checkbox"
                        checked={(editing.product_ids || []).includes(p.id)}
                        onChange={(e) => {
                          const cur = editing.product_ids || [];
                          setEditing((prev) => ({
                            ...prev!,
                            product_ids: e.target.checked
                              ? [...cur, p.id]
                              : cur.filter((x) => x !== p.id),
                          }));
                        }}
                      />
                      <span className="truncate">{p.name}</span>
                      <span className="ml-auto shrink-0 text-[11px] text-[#737373]">
                        {p.category_name}
                      </span>
                    </label>
                  ))}
                </div>
              </FormField>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="SEO Title">
                <TextInput
                  value={editing.seo_title || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, seo_title: e.target.value }))}
                />
              </FormField>
              <FormField label="SEO Description">
                <TextInput
                  value={editing.seo_description || ''}
                  onChange={(e) => setEditing((p) => ({ ...p, seo_description: e.target.value }))}
                />
              </FormField>
            </div>

            <div className="flex flex-wrap gap-6 pt-1">
              <ToggleSwitch
                label="Featured Collection"
                checked={editing.is_featured !== false}
                onChange={(v) => setEditing((p) => ({ ...p, is_featured: v }))}
              />
              <ToggleSwitch
                label="Active (Publicly Visible)"
                checked={editing.is_active !== false}
                onChange={(v) => setEditing((p) => ({ ...p, is_active: v }))}
              />
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(delTarget)}
        title="Delete Collection"
        message={`Delete "${delTarget?.name}"? Associated products will remain in your catalog.`}
        confirmLabel="Delete Collection"
        danger
        onCancel={() => setDelTarget(null)}
        onConfirm={async () => {
          if (!delTarget) return;
          await adminApi.deleteCollection(delTarget.id);
          toast('Collection deleted.');
          setDelTarget(null);
          load();
        }}
      />
    </div>
  );
}
