import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type { AdminSizeChart } from '../types';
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

const EMPTY_CHART: Partial<AdminSizeChart> = {
  name: '',
  slug: '',
  unit: 'cm',
  columns: ['Size', 'Chest', 'Length'],
  rows: [
    { Size: 'S', Chest: '48', Length: '70' },
    { Size: 'M', Chest: '51', Length: '72' },
    { Size: 'L', Chest: '54', Length: '74' },
    { Size: 'XL', Chest: '57', Length: '76' },
  ],
  notes: '',
  is_default: false,
  is_active: true,
};

export function SizeChartsAdminPage() {
  const { toast } = useToast();
  const [charts, setCharts] = useState<AdminSizeChart[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminSizeChart> | null>(null);
  const [newColName, setNewColName] = useState('');
  const [delTarget, setDelTarget] = useState<AdminSizeChart | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getSizeCharts()
      .then((r) => setCharts(r.size_charts))
      .catch((err) => toast(err.message || 'Failed to load size charts.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    if (!editing?.name?.trim()) return toast('Name is required.', 'error');
    setSaving(true);
    try {
      if (editing.id) await adminApi.updateSizeChart(editing.id, editing);
      else await adminApi.createSizeChart(editing);
      toast('Size chart saved.');
      setEditing(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const addColumn = () => {
    const clean = newColName.trim();
    if (!clean || !editing) return;
    if ((editing.columns || []).includes(clean)) return;
    setEditing({
      ...editing,
      columns: [...(editing.columns || []), clean],
      rows: (editing.rows || []).map((r) => ({ ...r, [clean]: '' })),
    });
    setNewColName('');
  };

  const removeColumn = (col: string) => {
    if (!editing || (editing.columns || []).length <= 1) return;
    setEditing({
      ...editing,
      columns: (editing.columns || []).filter((c) => c !== col),
    });
  };

  return (
    <div>
      <AdminPageHeader
        title="Master Size Charts"
        description="Configure reusable size guides assigned to products, brands, or categories. Resolution priority: Product → Brand → Category → Default."
        actions={
          <button type="button" onClick={() => setEditing(JSON.parse(JSON.stringify(EMPTY_CHART)))} className={btnPrimary}>
            <Plus className="h-3.5 w-3.5" />
            New Size Chart
          </button>
        }
      />

      {loading ? (
        <AdminLoading />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {charts.map((sc) => (
            <div key={sc.id} className="rounded-xl border border-[#EAEAEA] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#171717]">{sc.name}</h3>
                    {sc.is_default && <StatusBadge tone="dark">Default</StatusBadge>}
                    {!sc.is_active && <StatusBadge tone="neutral">Disabled</StatusBadge>}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#737373]">
                    Unit: {sc.unit.toUpperCase()} · {sc.rows.length} sizes · {sc.columns.join(', ')}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => setEditing(JSON.parse(JSON.stringify(sc)))} className={`${btnSecondary} px-2.5 py-1`}>
                    Edit
                  </button>
                  <button type="button" onClick={() => setDelTarget(sc)} className={`${btnDanger} px-2 py-1`}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              {sc.notes && <p className="mt-3 text-xs leading-relaxed text-[#737373]">{sc.notes}</p>}
            </div>
          ))}
        </div>
      )}

      <AdminModal
        open={editing !== null}
        title={editing?.id ? 'Edit Size Chart' : 'New Size Chart'}
        onClose={() => setEditing(null)}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" disabled={saving} onClick={handleSave} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Chart'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Chart Name" required className="sm:col-span-2">
                <TextInput value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </FormField>
              <FormField label="Base Unit">
                <SelectInput value={editing.unit || 'cm'} onChange={(e) => setEditing({ ...editing, unit: e.target.value as 'cm' | 'in' })}>
                  <option value="cm">Centimeters (CM)</option>
                  <option value="in">Inches (IN)</option>
                </SelectInput>
              </FormField>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <TextInput value={newColName} onChange={(e) => setNewColName(e.target.value)} placeholder="Add column (e.g. Shoulder)" className="max-w-[200px]" />
              <button type="button" onClick={addColumn} className={btnSecondary}>
                <Plus className="h-3.5 w-3.5" />
                Add Column
              </button>
            </div>

            <div className="overflow-x-auto rounded-lg border border-[#EAEAEA]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8]">
                    {(editing.columns || []).map((col) => (
                      <th key={col} className="px-3 py-2 font-medium text-[#525252]">
                        <div className="flex items-center justify-between gap-2">
                          <span>{col}</span>
                          {(editing.columns || []).length > 1 && (
                            <button type="button" onClick={() => removeColumn(col)} className="text-[#A3A3A3] hover:text-red-600">×</button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="w-10 px-2 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {(editing.rows || []).map((row, rIdx) => (
                    <tr key={rIdx}>
                      {(editing.columns || []).map((col) => (
                        <td key={col} className="p-1.5">
                          <TextInput
                            value={row[col] || ''}
                            onChange={(e) =>
                              setEditing({
                                ...editing,
                                rows: (editing.rows || []).map((r, i) => (i === rIdx ? { ...r, [col]: e.target.value } : r)),
                              })
                            }
                            className="h-8"
                          />
                        </td>
                      ))}
                      <td className="p-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => setEditing({ ...editing, rows: (editing.rows || []).filter((_, i) => i !== rIdx) })}
                          className="rounded p-1 text-[#A3A3A3] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button
              type="button"
              onClick={() => {
                const emptyRow: Record<string, string> = {};
                (editing.columns || []).forEach((c) => (emptyRow[c] = ''));
                setEditing({ ...editing, rows: [...(editing.rows || []), emptyRow] });
              }}
              className={btnSecondary}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Row
            </button>

            <FormField label="Notes (shown under table)">
              <TextArea rows={2} value={editing.notes || ''} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
            </FormField>

            <div className="grid grid-cols-2 gap-4 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
              <ToggleSwitch label="Global Default" checked={Boolean(editing.is_default)} onChange={(v) => setEditing({ ...editing, is_default: v })} />
              <ToggleSwitch label="Active" checked={Boolean(editing.is_active)} onChange={(v) => setEditing({ ...editing, is_active: v })} />
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={delTarget !== null}
        title={`Delete "${delTarget?.name}"?`}
        message="Products, brands, and categories using this chart will revert to inheriting the default chart."
        confirmLabel="Delete Chart"
        danger
        onCancel={() => setDelTarget(null)}
        onConfirm={async () => {
          if (!delTarget) return;
          await adminApi.deleteSizeChart(delTarget.id);
          toast('Deleted.');
          setDelTarget(null);
          load();
        }}
      />
    </div>
  );
}
