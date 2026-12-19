import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminClub, AdminCollection, AdminProductRow } from '../types';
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

const EMPTY_CLUB: Partial<AdminClub> = {
  name: '',
  short_name: '',
  slug: '',
  entity_type: 'club',
  league: '',
  country: '',
  logo_url: '',
  cover_image_url: '',
  description: '',
  is_featured: true,
  sort_order: 0,
  is_active: true,
  seo_title: '',
  seo_description: '',
};

const EMPTY_COL: Partial<AdminCollection> = {
  name: '',
  slug: '',
  subtitle: '',
  description: '',
  image_url: '',
  filter_type: 'manual',
  filter_value: '',
  is_featured: true,
  sort_order: 0,
  is_active: true,
  product_ids: [],
};

export function ClubsAdminPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<'clubs' | 'collections'>('clubs');
  const [typeFilter, setTypeFilter] = useState<'all' | 'club' | 'national_team'>('all');
  const [clubs, setClubs] = useState<AdminClub[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [allProducts, setAllProducts] = useState<AdminProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingClub, setEditingClub] = useState<Partial<AdminClub> | null>(null);
  const [editingCol, setEditingCol] = useState<Partial<AdminCollection> | null>(null);
  const [delClub, setDelClub] = useState<AdminClub | null>(null);
  const [delCol, setDelCol] = useState<AdminCollection | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([adminApi.getClubs(), adminApi.getCollections()])
      .then(([cl, col]) => {
        setClubs(cl.clubs);
        setCollections(col.collections);
      })
      .catch((err) => toast(err.message || 'Failed to load data.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
    adminApi.getProducts({ limit: 50 }).then((r) => setAllProducts(r.products)).catch(() => {});
  }, [load]);

  const saveClub = async () => {
    if (!editingClub?.name?.trim()) return toast('Name is required.', 'error');
    setSaving(true);
    try {
      if (editingClub.id) await adminApi.updateClub(editingClub.id, editingClub);
      else await adminApi.createClub(editingClub);
      toast('Saved.');
      setEditingClub(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveCol = async () => {
    if (!editingCol?.name?.trim()) return toast('Collection name is required.', 'error');
    setSaving(true);
    try {
      if (editingCol.id) await adminApi.updateCollection(editingCol.id, editingCol);
      else await adminApi.createCollection(editingCol);
      toast('Collection saved.');
      setEditingCol(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filteredClubs = clubs.filter((c) => typeFilter === 'all' || c.entity_type === typeFilter);

  return (
    <div>
      <AdminPageHeader
        title="Clubs, National Teams & Collections"
        description="Manage football club directories, national federations, and curated product collections."
        actions={
          tab === 'clubs' ? (
            <button type="button" onClick={() => setEditingClub({ ...EMPTY_CLUB })} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              Add Club / Team
            </button>
          ) : (
            <button type="button" onClick={() => setEditingCol({ ...EMPTY_COL })} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              Add Collection
            </button>
          )
        }
      />

      {/* Tabs */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#EAEAEA] bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('clubs')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium ${tab === 'clubs' ? 'bg-[#171717] text-white' : 'text-[#525252]'}`}
          >
            Clubs &amp; National Teams ({clubs.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('collections')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium ${tab === 'collections' ? 'bg-[#171717] text-white' : 'text-[#525252]'}`}
          >
            Collections ({collections.length})
          </button>
        </div>

        {tab === 'clubs' && (
          <SelectInput value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'all' | 'club' | 'national_team')} className="w-44">
            <option value="all">All Types</option>
            <option value="club">Football Clubs</option>
            <option value="national_team">National Teams</option>
          </SelectInput>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        {loading ? (
          <AdminLoading />
        ) : tab === 'clubs' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Club / Team</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">League / Country</th>
                  <th className="px-3 py-3">Jerseys</th>
                  <th className="px-3 py-3">Order</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filteredClubs.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded border border-[#EAEAEA] bg-[#F8F8F8] p-1">
                          {c.logo_url && <img src={c.logo_url} alt={c.name} className="h-full w-full object-contain" />}
                        </div>
                        <div>
                          <p className="font-semibold text-[#171717]">{c.name}</p>
                          <p className="text-[11px] text-[#737373]">{c.short_name || c.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge tone="neutral">{c.entity_type === 'national_team' ? 'National Team' : 'Club'}</StatusBadge>
                    </td>
                    <td className="px-3 py-3 text-[#525252]">
                      {[c.league, c.country].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="px-3 py-3 font-medium text-[#171717]">{c.product_count}</td>
                    <td className="px-3 py-3 text-[#525252]">{c.sort_order}</td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={c.is_active ? 'green' : 'neutral'}>{c.is_active ? 'Active' : 'Hidden'}</StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => setEditingClub({ ...c })} className={`${btnSecondary} px-2.5 py-1`}>Edit</button>
                        <button type="button" onClick={() => setDelClub(c)} className={`${btnDanger} px-2 py-1`}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Collection</th>
                  <th className="px-3 py-3">Rule</th>
                  <th className="px-3 py-3">Products</th>
                  <th className="px-3 py-3">Order</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {collections.map((col) => (
                  <tr key={col.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-14 shrink-0 overflow-hidden rounded border border-[#EAEAEA] bg-[#F8F8F8]">
                          {col.image_url && <img src={col.image_url} alt={col.name} className="h-full w-full object-cover" />}
                        </div>
                        <div>
                          <p className="font-semibold text-[#171717]">{col.name}</p>
                          <p className="text-[11px] text-[#737373]">{col.subtitle || col.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-[#525252]">
                      {col.filter_type}
                      {col.filter_value ? `: ${col.filter_value}` : ''}
                    </td>
                    <td className="px-3 py-3 font-medium text-[#171717]">{col.product_count}</td>
                    <td className="px-3 py-3 text-[#525252]">{col.sort_order}</td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={col.is_active ? 'green' : 'neutral'}>{col.is_active ? 'Active' : 'Hidden'}</StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => setEditingCol({ ...col })} className={`${btnSecondary} px-2.5 py-1`}>Edit</button>
                        <button type="button" onClick={() => setDelCol(col)} className={`${btnDanger} px-2 py-1`}>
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

      {/* Club Modal */}
      <AdminModal
        open={editingClub !== null}
        title={editingClub?.id ? 'Edit Club / National Team' : 'Add Club / National Team'}
        onClose={() => setEditingClub(null)}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setEditingClub(null)} className={btnSecondary}>Cancel</button>
            <button type="button" disabled={saving} onClick={saveClub} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        {editingClub && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Full Name" required>
                <TextInput value={editingClub.name || ''} onChange={(e) => setEditingClub({ ...editingClub, name: e.target.value })} />
              </FormField>
              <FormField label="Short Name">
                <TextInput value={editingClub.short_name || ''} onChange={(e) => setEditingClub({ ...editingClub, short_name: e.target.value })} />
              </FormField>
              <FormField label="Entity Type">
                <SelectInput value={editingClub.entity_type || 'club'} onChange={(e) => setEditingClub({ ...editingClub, entity_type: e.target.value as 'club' | 'national_team' })}>
                  <option value="club">Football Club</option>
                  <option value="national_team">National Team</option>
                </SelectInput>
              </FormField>
              <FormField label="Slug">
                <TextInput value={editingClub.slug || ''} onChange={(e) => setEditingClub({ ...editingClub, slug: e.target.value })} />
              </FormField>
              <FormField label="League / Confederation">
                <TextInput value={editingClub.league || ''} onChange={(e) => setEditingClub({ ...editingClub, league: e.target.value })} placeholder="Premier League / UEFA" />
              </FormField>
              <FormField label="Country">
                <TextInput value={editingClub.country || ''} onChange={(e) => setEditingClub({ ...editingClub, country: e.target.value })} />
              </FormField>
            </div>
            <FormField label="Description">
              <TextArea rows={2} value={editingClub.description || ''} onChange={(e) => setEditingClub({ ...editingClub, description: e.target.value })} />
            </FormField>
            <ImageUrlField label="Crest / Flag Logo" value={editingClub.logo_url || ''} onChange={(url) => setEditingClub({ ...editingClub, logo_url: url })} />
            <ImageUrlField label="Cover Banner Image" value={editingClub.cover_image_url || ''} onChange={(url) => setEditingClub({ ...editingClub, cover_image_url: url })} />
            <div className="grid grid-cols-3 gap-4 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
              <ToggleSwitch label="Active" checked={Boolean(editingClub.is_active)} onChange={(v) => setEditingClub({ ...editingClub, is_active: v })} />
              <ToggleSwitch label="Featured" checked={Boolean(editingClub.is_featured)} onChange={(v) => setEditingClub({ ...editingClub, is_featured: v })} />
              <FormField label="Order">
                <TextInput type="number" value={editingClub.sort_order ?? 0} onChange={(e) => setEditingClub({ ...editingClub, sort_order: Number(e.target.value) })} />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="SEO Title">
                <TextInput value={editingClub.seo_title || ''} onChange={(e) => setEditingClub({ ...editingClub, seo_title: e.target.value })} />
              </FormField>
              <FormField label="SEO Description">
                <TextInput value={editingClub.seo_description || ''} onChange={(e) => setEditingClub({ ...editingClub, seo_description: e.target.value })} />
              </FormField>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Collection Modal */}
      <AdminModal
        open={editingCol !== null}
        title={editingCol?.id ? 'Edit Collection' : 'Add Collection'}
        onClose={() => setEditingCol(null)}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setEditingCol(null)} className={btnSecondary}>Cancel</button>
            <button type="button" disabled={saving} onClick={saveCol} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Collection'}
            </button>
          </>
        }
      >
        {editingCol && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Name" required>
                <TextInput value={editingCol.name || ''} onChange={(e) => setEditingCol({ ...editingCol, name: e.target.value })} />
              </FormField>
              <FormField label="Subtitle">
                <TextInput value={editingCol.subtitle || ''} onChange={(e) => setEditingCol({ ...editingCol, subtitle: e.target.value })} />
              </FormField>
            </div>
            <FormField label="Description">
              <TextArea rows={2} value={editingCol.description || ''} onChange={(e) => setEditingCol({ ...editingCol, description: e.target.value })} />
            </FormField>
            <ImageUrlField label="Cover Image" value={editingCol.image_url || ''} onChange={(url) => setEditingCol({ ...editingCol, image_url: url })} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Filter Rule">
                <SelectInput
                  value={editingCol.filter_type || 'manual'}
                  onChange={(e) => setEditingCol({ ...editingCol, filter_type: e.target.value as AdminCollection['filter_type'] })}
                >
                  <option value="manual">Manual Product Selection</option>
                  <option value="product_type">Auto: Product / Kit Type</option>
                  <option value="entity_type">Auto: Team Type</option>
                  <option value="category">Auto: Category Slug</option>
                </SelectInput>
              </FormField>
              {editingCol.filter_type !== 'manual' && (
                <FormField label="Filter Value" hint="e.g. Home Jersey, national_team, football-jerseys">
                  <TextInput value={editingCol.filter_value || ''} onChange={(e) => setEditingCol({ ...editingCol, filter_value: e.target.value })} />
                </FormField>
              )}
            </div>
            {editingCol.filter_type === 'manual' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#171717]">Assigned Products</label>
                <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5">
                  {allProducts.map((p) => {
                    const checked = (editingCol.product_ids || []).includes(p.id);
                    return (
                      <label key={p.id} className="flex items-center gap-2 text-xs text-[#525252]">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const next = e.target.checked
                              ? [...(editingCol.product_ids || []), p.id]
                              : (editingCol.product_ids || []).filter((id) => id !== p.id);
                            setEditingCol({ ...editingCol, product_ids: next });
                          }}
                        />
                        <span className="truncate">{p.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="grid grid-cols-3 gap-4 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
              <ToggleSwitch label="Active" checked={Boolean(editingCol.is_active)} onChange={(v) => setEditingCol({ ...editingCol, is_active: v })} />
              <ToggleSwitch label="Featured" checked={Boolean(editingCol.is_featured)} onChange={(v) => setEditingCol({ ...editingCol, is_featured: v })} />
              <FormField label="Order">
                <TextInput type="number" value={editingCol.sort_order ?? 0} onChange={(e) => setEditingCol({ ...editingCol, sort_order: Number(e.target.value) })} />
              </FormField>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={delClub !== null}
        title={`Delete "${delClub?.name}"?`}
        message="Associated products will remain in the catalog with their club link cleared."
        confirmLabel="Delete"
        danger
        onCancel={() => setDelClub(null)}
        onConfirm={async () => {
          if (!delClub) return;
          await adminApi.deleteClub(delClub.id);
          toast('Deleted.');
          setDelClub(null);
          load();
        }}
      />

      <ConfirmDialog
        open={delCol !== null}
        title={`Delete "${delCol?.name}"?`}
        message="This removes the curated collection without deleting any products."
        confirmLabel="Delete"
        danger
        onCancel={() => setDelCol(null)}
        onConfirm={async () => {
          if (!delCol) return;
          await adminApi.deleteCollection(delCol.id);
          toast('Collection deleted.');
          setDelCol(null);
          load();
        }}
      />
    </div>
  );
}
