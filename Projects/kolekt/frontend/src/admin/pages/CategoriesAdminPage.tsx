import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi, AdminApiError } from '../api';
import type { AdminAttributeGroup, AdminCategory, AdminSizeChart } from '../types';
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

const EMPTY_CAT: Partial<AdminCategory> = {
  name: '',
  slug: '',
  description: '',
  image_url: '',
  icon: '',
  parent_id: null,
  size_chart_id: null,
  layout_type: 'grid-4',
  attribute_group_ids: [],
  sort_order: 0,
  is_featured: true,
  is_active: true,
  seo_title: '',
  seo_description: '',
};

export function CategoriesAdminPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<AdminCategory[]>([]);
  const [sizeCharts, setSizeCharts] = useState<AdminSizeChart[]>([]);
  const [attributeGroups, setAttributeGroups] = useState<AdminAttributeGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminCategory> | null>(null);
  const [saving, setSaving] = useState(false);

  const [delTarget, setDelTarget] = useState<AdminCategory | null>(null);
  const [reassignTo, setReassignTo] = useState('');
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getCategories()
      .then((res) => setItems(res.categories))
      .catch((err) => toast(err.message || 'Failed to load categories.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
    adminApi.getSizeCharts().then((r) => setSizeCharts(r.size_charts)).catch(() => {});
    adminApi.getAttributes().then((r) => setAttributeGroups(r.groups)).catch(() => {});
  }, [load]);

  const handleSave = async () => {
    if (!editing?.name?.trim()) return toast('Name is required.', 'error');
    setSaving(true);
    try {
      if (editing.id) {
        await adminApi.updateCategory(editing.id, editing);
        toast('Category updated.');
      } else {
        await adminApi.createCategory(editing);
        toast('Category created.');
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
    setDeleting(true);
    try {
      await adminApi.deleteCategory(delTarget.id, reassignTo ? Number(reassignTo) : undefined);
      toast('Category deleted.');
      setDelTarget(null);
      setReassignTo('');
      load();
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 409) {
        toast(err.message, 'error');
      } else {
        toast(err instanceof Error ? err.message : 'Delete failed.', 'error');
      }
    } finally {
      setDeleting(false);
    }
  };

  const otherCategories = items.filter((c) => delTarget && c.id !== delTarget.id);

  return (
    <div>
      <AdminPageHeader
        title="Categories"
        description="Dynamic product categories supporting hierarchy, size chart defaults, and safe product reassignment on delete. Disabling a category hides its products publicly."
        actions={
          <button type="button" onClick={() => setEditing({ ...EMPTY_CAT })} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            Add Category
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
                  <th className="px-4 py-3">Category</th>
                  <th className="px-3 py-3">Slug</th>
                  <th className="px-3 py-3">Products</th>
                  <th className="px-3 py-3">Order</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {items.map((cat) => (
                  <tr key={cat.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 shrink-0 overflow-hidden rounded border border-[#EAEAEA] bg-[#F8F8F8]">
                          {cat.image_url && <img src={cat.image_url} alt={cat.name} className="h-full w-full object-cover" />}
                        </div>
                        <div>
                          <p className="font-semibold text-[#171717]">{cat.name}</p>
                          {cat.parent_id && (
                            <p className="text-[11px] text-[#737373]">
                              Subcategory of {items.find((x) => x.id === cat.parent_id)?.name || 'Parent'}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#737373]">{cat.slug}</td>
                    <td className="px-3 py-3 font-medium text-[#171717]">{cat.product_count}</td>
                    <td className="px-3 py-3 text-[#525252]">{cat.sort_order}</td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={cat.is_active ? 'green' : 'neutral'}>
                        {cat.is_active ? 'Active' : 'Disabled'}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => setEditing({ ...cat })} className={`${btnSecondary} px-2.5 py-1`}>
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDelTarget(cat);
                            setReassignTo(items.find((c) => c.id !== cat.id)?.id ? String(items.find((c) => c.id !== cat.id)!.id) : '');
                          }}
                          className={`${btnDanger} px-2 py-1`}
                        >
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

      {/* Editor Modal */}
      <AdminModal
        open={editing !== null}
        title={editing?.id ? 'Edit Category' : 'Add Category'}
        onClose={() => setEditing(null)}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" disabled={saving} onClick={handleSave} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Category'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Name" required>
                <TextInput value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </FormField>
              <FormField label="Slug">
                <TextInput value={editing.slug || ''} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} placeholder="auto-generated" />
              </FormField>
            </div>
            <FormField label="Description">
              <TextArea rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </FormField>
            <ImageUrlField
              label="Category Image"
              value={editing.image_url || ''}
              onChange={(url) => setEditing({ ...editing, image_url: url })}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Parent Category">
                <SelectInput
                  value={editing.parent_id ? String(editing.parent_id) : ''}
                  onChange={(e) => setEditing({ ...editing, parent_id: e.target.value ? Number(e.target.value) : null })}
                >
                  <option value="">None (Top level)</option>
                  {items.filter((c) => c.id !== editing.id).map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Default Size Chart">
                <SelectInput
                  value={editing.size_chart_id ? String(editing.size_chart_id) : ''}
                  onChange={(e) => setEditing({ ...editing, size_chart_id: e.target.value ? Number(e.target.value) : null })}
                >
                  <option value="">Global default</option>
                  {sizeCharts.map((sc) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Display Order">
                <TextInput
                  type="number"
                  value={editing.sort_order ?? 0}
                  onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Category Icon (optional)" hint="Icon keyword or short glyph e.g. sparkles, shirt, laptop">
                <TextInput value={editing.icon || ''} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} placeholder="optional" />
              </FormField>
              <FormField label="Catalog Layout">
                <SelectInput value={editing.layout_type || 'grid-4'} onChange={(e) => setEditing({ ...editing, layout_type: e.target.value })}>
                  <option value="grid-4">4-Column Grid</option>
                  <option value="grid-3">3-Column Grid</option>
                  <option value="list">Compact List</option>
                </SelectInput>
              </FormField>
            </div>
            {attributeGroups.length > 0 && (
              <FormField label="Assigned Attribute Groups" hint="Products in this category automatically display fields from selected attribute templates.">
                <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
                  {attributeGroups.map((grp) => (
                    <label key={grp.id} className="flex items-center gap-2 text-xs text-[#171717]">
                      <input
                        type="checkbox"
                        checked={(editing.attribute_group_ids || []).includes(grp.id)}
                        onChange={(e) => {
                          const cur = editing.attribute_group_ids || [];
                          setEditing({
                            ...editing,
                            attribute_group_ids: e.target.checked
                              ? [...cur, grp.id]
                              : cur.filter((x) => x !== grp.id),
                          });
                        }}
                      />
                      <span>{grp.name}</span>
                      <span className="ml-auto text-[11px] text-[#737373]">
                        {grp.attribute_ids.length} attr(s)
                      </span>
                    </label>
                  ))}
                </div>
              </FormField>
            )}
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

      {/* Safe Delete w/ Reassignment */}
      <ConfirmDialog
        open={delTarget !== null}
        title={`Delete "${delTarget?.name}"?`}
        message={
          delTarget && delTarget.product_count > 0
            ? `Warning: ${delTarget.product_count} product(s) currently belong to this category. Choose another category to safely reassign them before deletion.`
            : 'This category has no assigned products and can be safely removed.'
        }
        confirmLabel={delTarget && delTarget.product_count > 0 ? 'Reassign & Delete' : 'Delete Category'}
        danger
        busy={deleting}
        onCancel={() => setDelTarget(null)}
        onConfirm={handleDelete}
      >
        {delTarget && delTarget.product_count > 0 && (
          <FormField label="Reassign products to" required>
            <SelectInput value={reassignTo} onChange={(e) => setReassignTo(e.target.value)}>
              {otherCategories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </SelectInput>
          </FormField>
        )}
      </ConfirmDialog>
    </div>
  );
}
