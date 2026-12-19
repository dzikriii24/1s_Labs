import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import type {
  AdminAttributeDefinition,
  AdminAttributeGroup,
  AdminCategory,
  AttributeDataType,
} from '../types';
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
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';

const DATA_TYPES: { value: AttributeDataType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number (Integer)' },
  { value: 'decimal', label: 'Decimal' },
  { value: 'select', label: 'Dropdown (Single)' },
  { value: 'multiselect', label: 'Multiple Selection' },
  { value: 'boolean', label: 'Boolean (Yes / No)' },
  { value: 'color', label: 'Color' },
  { value: 'date', label: 'Date' },
  { value: 'url', label: 'URL' },
  { value: 'measurement', label: 'Measurement with Unit' },
];

const EMPTY_ATTR: Partial<AdminAttributeDefinition> = {
  name: '',
  attr_key: '',
  description: '',
  data_type: 'text',
  unit: '',
  options: [],
  default_value: '',
  is_required: false,
  is_filterable: false,
  is_searchable: false,
  show_on_detail: true,
  show_on_card: false,
  sort_order: 0,
  is_active: true,
  group_ids: [],
};

const EMPTY_GROUP: Partial<AdminAttributeGroup> = {
  name: '',
  slug: '',
  description: '',
  sort_order: 0,
  is_active: true,
  attribute_ids: [],
  category_ids: [],
};

export function AttributesAdminPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState<'attributes' | 'groups'>('attributes');
  const [attributes, setAttributes] = useState<AdminAttributeDefinition[]>([]);
  const [groups, setGroups] = useState<AdminAttributeGroup[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingAttr, setEditingAttr] = useState<Partial<AdminAttributeDefinition> | null>(null);
  const [optionsText, setOptionsText] = useState('');
  const [editingGroup, setEditingGroup] = useState<Partial<AdminAttributeGroup> | null>(null);
  const [delAttr, setDelAttr] = useState<AdminAttributeDefinition | null>(null);
  const [delGroup, setDelGroup] = useState<AdminAttributeGroup | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([adminApi.getAttributes(), adminApi.getCategories()])
      .then(([attrRes, catRes]) => {
        setAttributes(attrRes.attributes);
        setGroups(attrRes.groups);
        setCategories(catRes.categories);
      })
      .catch((err) => toast(err.message || 'Failed to load attributes.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const openAttrEditor = (attr: Partial<AdminAttributeDefinition>) => {
    setEditingAttr({ ...attr });
    setOptionsText((attr.options || []).join(', '));
  };

  const saveAttr = async () => {
    if (!editingAttr?.name?.trim()) return toast('Attribute name is required.', 'error');
    const parsedOptions = optionsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = { ...editingAttr, options: parsedOptions };
    setSaving(true);
    try {
      if (editingAttr.id) {
        await adminApi.updateAttribute(editingAttr.id, payload);
        toast('Attribute updated.');
      } else {
        await adminApi.createAttribute(payload);
        toast('Attribute created.');
      }
      setEditingAttr(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveGroup = async () => {
    if (!editingGroup?.name?.trim()) return toast('Group name is required.', 'error');
    setSaving(true);
    try {
      if (editingGroup.id) {
        await adminApi.updateAttributeGroup(editingGroup.id, editingGroup);
        toast('Attribute group updated.');
      } else {
        await adminApi.createAttributeGroup(editingGroup);
        toast('Attribute group created.');
      }
      setEditingGroup(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const needsOptions =
    editingAttr?.data_type === 'select' || editingAttr?.data_type === 'multiselect';

  return (
    <div>
      <AdminPageHeader
        title="Attributes & Attribute Groups"
        description="Define custom product specifications, filterable attributes, and reusable templates assigned to categories without touching code."
        actions={
          <button
            type="button"
            onClick={() =>
              tab === 'attributes'
                ? openAttrEditor({ ...EMPTY_ATTR })
                : setEditingGroup({ ...EMPTY_GROUP })
            }
            className={btnPrimary}
          >
            <Plus className="h-3.5 w-3.5" />
            {tab === 'attributes' ? 'Add Attribute' : 'Add Attribute Group'}
          </button>
        }
      />

      {/* Tabs */}
      <div className="mb-5 flex border-b border-[#EAEAEA]">
        <button
          type="button"
          onClick={() => setTab('attributes')}
          className={`border-b-2 px-4 py-2.5 text-xs font-medium ${
            tab === 'attributes'
              ? 'border-[#171717] text-[#171717]'
              : 'border-transparent text-[#737373] hover:text-[#171717]'
          }`}
        >
          Attribute Definitions ({attributes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('groups')}
          className={`border-b-2 px-4 py-2.5 text-xs font-medium ${
            tab === 'groups'
              ? 'border-[#171717] text-[#171717]'
              : 'border-transparent text-[#737373] hover:text-[#171717]'
          }`}
        >
          Attribute Groups ({groups.length})
        </button>
      </div>

      {loading ? (
        <AdminLoading />
      ) : tab === 'attributes' ? (
        <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Attribute</th>
                  <th className="px-3 py-3">Key</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Capabilities</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {attributes.map((attr) => (
                  <tr key={attr.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#171717]">{attr.name}</p>
                      {attr.description && (
                        <p className="text-[11px] text-[#737373]">{attr.description}</p>
                      )}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#525252]">
                      {attr.attr_key}
                    </td>
                    <td className="px-3 py-3 text-[#525252]">
                      <StatusBadge tone="neutral">{attr.data_type}</StatusBadge>
                      {attr.unit && (
                        <span className="ml-1.5 text-[11px] text-[#737373]">({attr.unit})</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {attr.is_required && <StatusBadge tone="amber">Required</StatusBadge>}
                        {attr.is_filterable && <StatusBadge tone="green">Filterable</StatusBadge>}
                        {attr.is_searchable && <StatusBadge tone="neutral">Searchable</StatusBadge>}
                        {attr.show_on_card && <StatusBadge tone="neutral">Card</StatusBadge>}
                        {attr.show_on_detail && <StatusBadge tone="neutral">Detail</StatusBadge>}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={attr.is_active ? 'green' : 'neutral'}>
                        {attr.is_active ? 'Active' : 'Disabled'}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openAttrEditor(attr)}
                          className={`${btnSecondary} px-2.5 py-1`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDelAttr(attr)}
                          className={`${btnDanger} px-2 py-1`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {attributes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-xs text-[#737373]">
                      No dynamic attributes configured yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                  <th className="px-4 py-3">Group Name</th>
                  <th className="px-3 py-3">Attributes</th>
                  <th className="px-3 py-3">Assigned Categories</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {groups.map((grp) => (
                  <tr key={grp.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#171717]">{grp.name}</p>
                      {grp.description && (
                        <p className="text-[11px] text-[#737373]">{grp.description}</p>
                      )}
                    </td>
                    <td className="px-3 py-3 text-[#525252]">
                      {grp.attribute_ids.length} attribute(s)
                    </td>
                    <td className="px-3 py-3 text-[#525252]">
                      <div className="flex flex-wrap gap-1">
                        {grp.category_ids.map((cid) => {
                          const cat = categories.find((c) => c.id === cid);
                          return cat ? (
                            <StatusBadge key={cid} tone="neutral">{cat.name}</StatusBadge>
                          ) : null;
                        })}
                        {grp.category_ids.length === 0 && (
                          <span className="text-[11px] text-[#A3A3A3]">Not assigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={grp.is_active ? 'green' : 'neutral'}>
                        {grp.is_active ? 'Active' : 'Disabled'}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingGroup({ ...grp })}
                          className={`${btnSecondary} px-2.5 py-1`}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDelGroup(grp)}
                          className={`${btnDanger} px-2 py-1`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {groups.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-xs text-[#737373]">
                      No attribute groups created yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Attribute Editor Modal */}
      <AdminModal
        open={Boolean(editingAttr)}
        title={editingAttr?.id ? `Edit Attribute: ${editingAttr.name}` : 'Create Product Attribute'}
        onClose={() => setEditingAttr(null)}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setEditingAttr(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" disabled={saving} onClick={saveAttr} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Attribute'}
            </button>
          </>
        }
      >
        {editingAttr && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Attribute Name" required>
                <TextInput
                  value={editingAttr.name || ''}
                  onChange={(e) => setEditingAttr((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Volume, Processor, Fragrance Notes"
                />
              </FormField>
              <FormField label="Attribute Key" hint="Leave blank to auto-generate (snake_case)">
                <TextInput
                  disabled={Boolean(editingAttr.id)}
                  value={editingAttr.attr_key || ''}
                  onChange={(e) => setEditingAttr((p) => ({ ...p, attr_key: e.target.value }))}
                  placeholder="e.g. volume"
                />
              </FormField>
              <FormField label="Data Type">
                <SelectInput
                  value={editingAttr.data_type || 'text'}
                  onChange={(e) =>
                    setEditingAttr((p) => ({ ...p, data_type: e.target.value as AttributeDataType }))
                  }
                >
                  {DATA_TYPES.map((dt) => (
                    <option key={dt.value} value={dt.value}>{dt.label}</option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Unit (optional)" hint="e.g. ml, GB, cm, g">
                <TextInput
                  value={editingAttr.unit || ''}
                  onChange={(e) => setEditingAttr((p) => ({ ...p, unit: e.target.value }))}
                  placeholder="ml / GB / cm"
                />
              </FormField>
              <FormField label="Default Value" className="sm:col-span-2">
                <TextInput
                  value={editingAttr.default_value || ''}
                  onChange={(e) => setEditingAttr((p) => ({ ...p, default_value: e.target.value }))}
                />
              </FormField>
              <FormField label="Description / Helper Text" className="sm:col-span-2">
                <TextInput
                  value={editingAttr.description || ''}
                  onChange={(e) => setEditingAttr((p) => ({ ...p, description: e.target.value }))}
                />
              </FormField>
            </div>

            {needsOptions && (
              <FormField label="Selectable Options (comma-separated)" hint="Example: 50 ml, 100 ml, 200 ml">
                <TextInput
                  value={optionsText}
                  onChange={(e) => setOptionsText(e.target.value)}
                  placeholder="Option A, Option B, Option C"
                />
              </FormField>
            )}

            <div className="grid grid-cols-1 gap-3 border-t border-[#EAEAEA] pt-3 sm:grid-cols-2">
              <ToggleSwitch
                label="Filterable in Public Catalog"
                checked={Boolean(editingAttr.is_filterable)}
                onChange={(v) => setEditingAttr((p) => ({ ...p, is_filterable: v }))}
              />
              <ToggleSwitch
                label="Searchable"
                checked={Boolean(editingAttr.is_searchable)}
                onChange={(v) => setEditingAttr((p) => ({ ...p, is_searchable: v }))}
              />
              <ToggleSwitch
                label="Visible on Product Detail"
                checked={editingAttr.show_on_detail !== false}
                onChange={(v) => setEditingAttr((p) => ({ ...p, show_on_detail: v }))}
              />
              <ToggleSwitch
                label="Visible on Product Card"
                checked={Boolean(editingAttr.show_on_card)}
                onChange={(v) => setEditingAttr((p) => ({ ...p, show_on_card: v }))}
              />
              <ToggleSwitch
                label="Required When Publishing"
                checked={Boolean(editingAttr.is_required)}
                onChange={(v) => setEditingAttr((p) => ({ ...p, is_required: v }))}
              />
              <ToggleSwitch
                label="Active"
                checked={editingAttr.is_active !== false}
                onChange={(v) => setEditingAttr((p) => ({ ...p, is_active: v }))}
              />
            </div>

            {groups.length > 0 && (
              <FormField label="Include in Attribute Groups">
                <div className="grid grid-cols-2 gap-2">
                  {groups.map((grp) => (
                    <label key={grp.id} className="flex items-center gap-2 text-xs text-[#525252]">
                      <input
                        type="checkbox"
                        checked={(editingAttr.group_ids || []).includes(grp.id)}
                        onChange={(e) => {
                          const cur = editingAttr.group_ids || [];
                          setEditingAttr((p) => ({
                            ...p,
                            group_ids: e.target.checked
                              ? [...cur, grp.id]
                              : cur.filter((x) => x !== grp.id),
                          }));
                        }}
                      />
                      <span>{grp.name}</span>
                    </label>
                  ))}
                </div>
              </FormField>
            )}
          </div>
        )}
      </AdminModal>

      {/* Attribute Group Editor Modal */}
      <AdminModal
        open={Boolean(editingGroup)}
        title={editingGroup?.id ? `Edit Group: ${editingGroup.name}` : 'Create Attribute Group'}
        onClose={() => setEditingGroup(null)}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setEditingGroup(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="button" disabled={saving} onClick={saveGroup} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Group'}
            </button>
          </>
        }
      >
        {editingGroup && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Group Name" required>
                <TextInput
                  value={editingGroup.name || ''}
                  onChange={(e) => setEditingGroup((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Perfume Specs, Electronics, Football Jersey"
                />
              </FormField>
              <FormField label="Slug">
                <TextInput
                  value={editingGroup.slug || ''}
                  onChange={(e) => setEditingGroup((p) => ({ ...p, slug: e.target.value }))}
                />
              </FormField>
              <FormField label="Description" className="sm:col-span-2">
                <TextInput
                  value={editingGroup.description || ''}
                  onChange={(e) => setEditingGroup((p) => ({ ...p, description: e.target.value }))}
                />
              </FormField>
            </div>

            <FormField label="Included Attributes">
              <div className="max-h-48 space-y-1.5 overflow-y-auto rounded-lg border border-[#EAEAEA] p-3">
                {attributes.map((attr) => (
                  <label key={attr.id} className="flex items-center justify-between gap-2 text-xs text-[#171717]">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={(editingGroup.attribute_ids || []).includes(attr.id)}
                        onChange={(e) => {
                          const cur = editingGroup.attribute_ids || [];
                          setEditingGroup((p) => ({
                            ...p,
                            attribute_ids: e.target.checked
                              ? [...cur, attr.id]
                              : cur.filter((x) => x !== attr.id),
                          }));
                        }}
                      />
                      <span>{attr.name}</span>
                    </span>
                    <span className="font-mono text-[10px] text-[#737373]">{attr.data_type}</span>
                  </label>
                ))}
              </div>
            </FormField>

            <FormField label="Assign to Categories">
              <div className="max-h-44 space-y-1.5 overflow-y-auto rounded-lg border border-[#EAEAEA] p-3">
                {categories.map((cat) => (
                  <label key={cat.id} className="flex items-center gap-2 text-xs text-[#171717]">
                    <input
                      type="checkbox"
                      checked={(editingGroup.category_ids || []).includes(cat.id)}
                      onChange={(e) => {
                        const cur = editingGroup.category_ids || [];
                        setEditingGroup((p) => ({
                          ...p,
                          category_ids: e.target.checked
                            ? [...cur, cat.id]
                            : cur.filter((x) => x !== cat.id),
                        }));
                      }}
                    />
                    <span>{cat.name}</span>
                  </label>
                ))}
              </div>
            </FormField>

            <ToggleSwitch
              label="Active"
              checked={editingGroup.is_active !== false}
              onChange={(v) => setEditingGroup((p) => ({ ...p, is_active: v }))}
            />
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(delAttr)}
        title="Delete Attribute"
        message={`Delete attribute "${delAttr?.name}"? Existing product values will be retained as unlinked custom specs.`}
        confirmLabel="Delete Attribute"
        danger
        onCancel={() => setDelAttr(null)}
        onConfirm={async () => {
          if (!delAttr) return;
          await adminApi.deleteAttribute(delAttr.id);
          toast('Attribute deleted.');
          setDelAttr(null);
          load();
        }}
      />

      <ConfirmDialog
        open={Boolean(delGroup)}
        title="Delete Attribute Group"
        message={`Delete attribute group "${delGroup?.name}"? Categories will no longer auto-load this template.`}
        confirmLabel="Delete Group"
        danger
        onCancel={() => setDelGroup(null)}
        onConfirm={async () => {
          if (!delGroup) return;
          await adminApi.deleteAttributeGroup(delGroup.id);
          toast('Attribute group deleted.');
          setDelGroup(null);
          load();
        }}
      />
    </div>
  );
}
