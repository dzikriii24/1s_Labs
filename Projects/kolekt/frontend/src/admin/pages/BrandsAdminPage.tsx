import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminBrand, AdminSizeChart } from '../types';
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

const EMPTY_BRAND: Partial<AdminBrand> = {
  name: '',
  slug: '',
  logo_url: '',
  cover_image_url: '',
  description: '',
  country: '',
  website_url: '',
  size_chart_id: null,
  is_featured: true,
  sort_order: 0,
  is_active: true,
  seo_title: '',
  seo_description: '',
};

export function BrandsAdminPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminBrand[]>([]);
  const [sizeCharts, setSizeCharts] = useState<AdminSizeChart[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminBrand> | null>(null);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState<AdminBrand | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getBrands()
      .then((res) => setItems(res.brands))
      .catch((err) => toast(err.message || 'Failed to load brands.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
    adminApi.getSizeCharts().then((r) => setSizeCharts(r.size_charts)).catch(() => {});
  }, [load]);

  const handleSave = async () => {
    if (!editing?.name?.trim()) return toast('Brand name is required.', 'error');
    setSaving(true);
    try {
      if (editing.id) {
        await adminApi.updateBrand(editing.id, editing);
        toast('Brand updated.');
      } else {
        await adminApi.createBrand(editing);
        toast('Brand created.');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!delTarget) return;
    try {
      await adminApi.deleteBrand(delTarget.id);
      toast('Brand deleted.');
      setDelTarget(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="Brands & Manufacturers"
        description="Manage kit makers and partner brands, including logos, descriptions, website URLs, and default brand size charts."
        actions={
          <button type="button" onClick={() => setEditing({ ...EMPTY_BRAND })} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            Add Brand
          </button>
        }
      />

      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        {loading ? (
          <AdminLoading />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Brand</th>
                  <th className="px-3 py-3">Country</th>
                  <th className="px-3 py-3">Products</th>
                  <th className="px-3 py-3">Order</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {items.map((brand) => (
                  <tr key={brand.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded border border-[#EAEAEA] bg-[#F8F8F8] p-1.5">
                          {brand.logo_url ? (
                            <img src={brand.logo_url} alt={brand.name} className="h-full w-full object-contain" />
                          ) : (
                            <span className="text-[10px] font-bold text-[#737373]">{brand.name.slice(0, 2).toUpperCase()}</span>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-[#171717]">{brand.name}</p>
                          <p className="font-mono text-[11px] text-[#737373]">{brand.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[#525252]">{brand.country || '—'}</td>
                    <td className="px-3 py-3 font-medium text-[#171717]">{brand.product_count}</td>
                    <td className="px-3 py-3 text-[#525252]">{brand.sort_order}</td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={brand.is_active ? 'green' : 'neutral'}>{brand.is_active ? 'Active' : 'Hidden'}</StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => setEditing({ ...brand })} className={`${btnSecondary} px-2.5 py-1`}>
                          Edit
                        </button>
                        <button type="button" onClick={() => setDelTarget(brand)} className={`${btnDanger} px-2 py-1`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminModal
        open={editing !== null}
        title={editing?.id ? 'Edit Brand' : 'Add Brand'}
        onClose={() => setEditing(null)}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" disabled={saving} onClick={handleSave} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Brand'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Brand Name" required>
                <TextInput value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </FormField>
              <FormField label="Slug">
                <TextInput value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
              </FormField>
              <FormField label="Country">
                <TextInput value={editing.country || ''} onChange={(e) => setEditing({ ...editing, country: e.target.value })} />
              </FormField>
              <FormField label="Official Website URL">
                <TextInput value={editing.website_url || ''} onChange={(e) => setEditing({ ...editing, website_url: e.target.value })} placeholder="https://..." />
              </FormField>
            </div>
            <FormField label="Description">
              <TextArea rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </FormField>
            <ImageUrlField label="Brand Logo" value={editing.logo_url || ''} onChange={(url) => setEditing({ ...editing, logo_url: url })} />
            <ImageUrlField label="Cover Image" value={editing.cover_image_url || ''} onChange={(url) => setEditing({ ...editing, cover_image_url: url })} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Brand Size Chart">
                <SelectInput
                  value={editing.size_chart_id ? String(editing.size_chart_id) : ''}
                  onChange={(e) => setEditing({ ...editing, size_chart_id: e.target.value ? Number(e.target.value) : null })}
                >
                  <option value="">Inherit category/default</option>
                  {sizeCharts.map((sc) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Display Order">
                <TextInput type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
              <ToggleSwitch label="Active" checked={Boolean(editing.is_active)} onChange={(v) => setEditing({ ...editing, is_active: v })} />
              <ToggleSwitch label="Featured" checked={Boolean(editing.is_featured)} onChange={(v) => setEditing({ ...editing, is_featured: v })} />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="SEO Title">
                <TextInput value={editing.seo_title || ''} onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })} />
              </FormField>
              <FormField label="SEO Description">
                <TextInput value={editing.seo_description || ''} onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })} />
              </FormField>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={delTarget !== null}
        title={`Delete "${delTarget?.name}"?`}
        message="Products linked to this brand will have their brand cleared (not deleted)."
        confirmLabel="Delete Brand"
        danger
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
