import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminMasterOption, MasterGroupKey } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  ConfirmDialog,
  FormField,
  SectionCard,
  StatusBadge,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';

const GROUP_META: { key: MasterGroupKey; label: string; desc: string; placeholder: string }[] = [
  { key: 'product_type', label: 'Product / Kit Types', desc: 'Used in Product Editor and catalog filter pills (e.g. Home Jersey, Away Jersey, Perfume).', placeholder: 'e.g. Fourth Jersey' },
  { key: 'season', label: 'Seasons / Eras', desc: 'Season or release era options in Product Editor & Season filter.', placeholder: 'e.g. 2027/2028' },
  { key: 'stock_status', label: 'Availability Statuses', desc: 'Stock labels displayed on product detail & cards.', placeholder: 'e.g. Ready Stock' },
  { key: 'condition_status', label: 'Conditions', desc: 'Product condition options (New, Mint, Vintage).', placeholder: 'e.g. Deadstock' },
  { key: 'authenticity_status', label: 'Authenticity Labels', desc: 'Verification badges/labels on product details.', placeholder: 'e.g. Player Issue' },
  { key: 'attribute_key', label: 'Attribute Templates', desc: 'Quick attribute name suggestions when adding specs to products.', placeholder: 'e.g. Fabric Weight' },
  { key: 'size_preset', label: 'Variant Size Presets', desc: 'Comma-separated labels (e.g. S,M,L,XL) applied in 1 click on Product Editor.', placeholder: 'e.g. XS,S,M,L,XL,XXL' },
  { key: 'currency', label: 'Currencies', desc: 'Supported pricing currencies.', placeholder: 'e.g. SGD' },
];

export function MasterDataPage() {
  const { toast } = useToast();
  const [activeGroup, setActiveGroup] = useState<MasterGroupKey>('product_type');
  const [grouped, setGrouped] = useState<Record<MasterGroupKey, AdminMasterOption[]> | null>(null);
  const [counts, setCounts] = useState({ categories: 0, brands: 0, clubs: 0, collections: 0, sizeCharts: 0 });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminMasterOption> | null>(null);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState<AdminMasterOption | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    Promise.allSettled([
      adminApi.getMasters(),
      adminApi.getCategories(),
      adminApi.getBrands(),
      adminApi.getClubs(),
      adminApi.getCollections(),
      adminApi.getSizeCharts(),
    ])
      .then(([mRes, cRes, bRes, clRes, colRes, scRes]) => {
        if (mRes.status === 'fulfilled') setGrouped(mRes.value.grouped);
        setCounts({
          categories: cRes.status === 'fulfilled' ? cRes.value.categories.length : 0,
          brands: bRes.status === 'fulfilled' ? bRes.value.brands.length : 0,
          clubs: clRes.status === 'fulfilled' ? clRes.value.clubs.length : 0,
          collections: colRes.status === 'fulfilled' ? colRes.value.collections.length : 0,
          sizeCharts: scRes.status === 'fulfilled' ? scRes.value.size_charts.length : 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    if (!editing?.label?.trim()) return toast('Label is required.', 'error');
    setSaving(true);
    try {
      const value = editing.value?.trim() || editing.label.trim();
      if (editing.id) {
        await adminApi.updateMaster(editing.id, {
          label: editing.label.trim(),
          value,
          sort_order: editing.sort_order ?? 0,
          is_active: editing.is_active ?? true,
        });
        toast('Master option updated.');
      } else {
        await adminApi.createMaster({
          group_key: editing.group_key || activeGroup,
          label: editing.label.trim(),
          value,
          sort_order: editing.sort_order ?? 0,
          is_active: editing.is_active ?? true,
        });
        toast('Master option added.');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !grouped) return <AdminLoading label="Loading master data..." />;

  const meta = GROUP_META.find((g) => g.key === activeGroup)!;
  const rows = grouped[activeGroup] || [];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Master Data"
        description="Centralized catalog masters powering every dropdown, preset, and filter across Product Editor and the public storefront."
        actions={
          <button
            type="button"
            onClick={() => setEditing({ group_key: activeGroup, label: '', value: '', sort_order: rows.length + 1, is_active: true })}
            className={btnPrimary}
          >
            <Plus className="h-3.5 w-3.5" />
            Add {meta.label.replace(/s$/, '')}
          </button>
        }
      />

      {/* Core Entity Masters Directory */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Categories', count: counts.categories, to: '/admin/categories' },
          { label: 'Brands', count: counts.brands, to: '/admin/brands' },
          { label: 'Clubs & Teams', count: counts.clubs, to: '/admin/clubs' },
          { label: 'Collections', count: counts.collections, to: '/admin/clubs' },
          { label: 'Size Charts', count: counts.sizeCharts, to: '/admin/size-charts' },
        ].map((item) => (
          <Link
            key={item.label}
            to={item.to}
            className="group flex items-center justify-between rounded-xl border border-[#EAEAEA] bg-white px-4 py-3 transition-colors hover:border-[#171717]"
          >
            <div>
              <p className="text-[11px] font-medium text-[#737373]">{item.label}</p>
              <p className="mt-0.5 text-lg font-semibold text-[#171717]">{item.count}</p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-[#A3A3A3] group-hover:text-[#171717]" />
          </Link>
        ))}
      </div>

      {/* Attribute / Option Masters */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-1 lg:col-span-4">
          {GROUP_META.map((g) => {
            const active = activeGroup === g.key;
            const count = (grouped[g.key] || []).length;
            return (
              <button
                key={g.key}
                type="button"
                onClick={() => setActiveGroup(g.key)}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs transition-colors ${
                  active ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#EAEAEA] bg-white text-[#171717] hover:bg-[#F8F8F8]'
                }`}
              >
                <span className="font-medium">{g.label}</span>
                <span className={`text-[11px] ${active ? 'text-white/75' : 'text-[#737373]'}`}>{count}</span>
              </button>
            );
          })}
        </div>

        <SectionCard
          title={meta.label}
          description={meta.desc}
          className="lg:col-span-8"
          actions={
            <button
              type="button"
              onClick={() => setEditing({ group_key: activeGroup, label: '', value: '', sort_order: rows.length + 1, is_active: true })}
              className={btnSecondary}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Option
            </button>
          }
        >
          <div className="divide-y divide-[#EAEAEA]">
            {rows.length === 0 ? (
              <p className="py-8 text-center text-xs text-[#737373]">No options yet in this master group.</p>
            ) : (
              rows.map((opt) => (
                <div key={opt.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#171717]">{opt.label}</span>
                      {!opt.is_active && <StatusBadge tone="neutral">Disabled</StatusBadge>}
                    </div>
                    {opt.value !== opt.label && (
                      <p className="font-mono text-[11px] text-[#737373]">Value: {opt.value}</p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="mr-2 text-[11px] text-[#A3A3A3]">#{opt.sort_order}</span>
                    <button type="button" onClick={() => setEditing({ ...opt })} className={`${btnSecondary} px-2.5 py-1`}>
                      Edit
                    </button>
                    <button type="button" onClick={() => setDelTarget(opt)} className={`${btnDanger} px-2 py-1`}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </SectionCard>
      </div>

      {/* Add/Edit Modal */}
      <AdminModal
        open={editing !== null}
        title={editing?.id ? `Edit ${meta.label}` : `Add ${meta.label}`}
        onClose={() => setEditing(null)}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" disabled={saving} onClick={handleSave} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Option'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <FormField label="Label" required>
              <TextInput
                value={editing.label || ''}
                onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                placeholder={meta.placeholder}
              />
            </FormField>
            <FormField
              label={activeGroup === 'size_preset' ? 'Sizes (comma-separated)' : 'Stored Value'}
              hint={activeGroup === 'size_preset' ? 'Example: XS,S,M,L,XL,XXL' : 'Leave blank to use Label as Value.'}
            >
              <TextInput
                value={editing.value || ''}
                onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                placeholder={meta.placeholder}
              />
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Sort Order">
                <TextInput
                  type="number"
                  value={editing.sort_order ?? 0}
                  onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })}
                />
              </FormField>
              <div className="flex items-end pb-1">
                <ToggleSwitch label="Active" checked={editing.is_active !== false} onChange={(v) => setEditing({ ...editing, is_active: v })} />
              </div>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={delTarget !== null}
        title={`Delete "${delTarget?.label}"?`}
        message="Existing products keeping this value are unaffected, but it will no longer appear in master dropdowns."
        confirmLabel="Delete"
        danger
        onCancel={() => setDelTarget(null)}
        onConfirm={async () => {
          if (!delTarget) return;
          await adminApi.deleteMaster(delTarget.id);
          toast('Master option deleted.');
          setDelTarget(null);
          load();
        }}
      />
    </div>
  );
}
