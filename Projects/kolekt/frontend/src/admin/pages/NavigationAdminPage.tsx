import { useCallback, useEffect, useState, type DragEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import { useCmsConfig } from '../components/useCmsConfig';
import type { AdminNavItem, CmsNavbarConfig } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  CmsSaveBar,
  ColorField,
  FormField,
  ReorderControls,
  SectionCard,
  SelectInput,
  StatusBadge,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';

const DEFAULT_NAVBAR: CmsNavbarConfig = {
  show_logo: true,
  show_site_name: false,
  sticky: true,
  show_search: true,
  search_placeholder: 'Search catalog...',
  show_favorites: false,
  show_contact_button: false,
  show_mobile_menu: true,
  alignment: 'left',
  bg_color: '',
};

const DESTINATION_PRESETS = [
  { label: 'Homepage (/)', url: '/', type: 'home' },
  { label: 'Product Listing (/products)', url: '/products', type: 'products' },
  { label: 'Categories Listing (/categories)', url: '/categories', type: 'categories' },
  { label: 'Collections Listing (/collections)', url: '/collections', type: 'collections' },
  { label: 'Clubs Directory (/clubs)', url: '/clubs', type: 'clubs' },
  { label: 'Brands Directory (/brands)', url: '/brands', type: 'brands' },
  { label: 'About Page (/about)', url: '/about', type: 'about' },
  { label: 'Contact Page (/contact)', url: '/contact', type: 'contact' },
];

export function NavigationAdminPage() {
  const { toast } = useToast();
  const { value: navCfg, setValue: setNavCfg, hasDraft, dirty, loading: cfgLoading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('navbar', DEFAULT_NAVBAR);

  const [items, setItems] = useState<AdminNavItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminNavItem> | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const loadItems = useCallback(() => {
    setLoadingItems(true);
    adminApi
      .getNavItems('navbar')
      .then((res) => setItems(res.items))
      .catch((err) => toast(err.message || 'Failed to load menu items.', 'error'))
      .finally(() => setLoadingItems(false));
  }, [toast]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const moveItem = async (from: number, to: number) => {
    const topLevel = items.filter((i) => !i.parent_id);
    if (to < 0 || to >= topLevel.length) return;
    const reordered = [...topLevel];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    const children = items.filter((i) => i.parent_id);
    setItems([...reordered, ...children]);
    try {
      await adminApi.reorderNavItems(reordered.map((i) => i.id));
      toast('Menu order updated.');
    } catch {
      loadItems();
    }
  };

  const handleSaveItem = async () => {
    if (!editing?.label?.trim() || !editing.url?.trim()) {
      return toast('Label and URL are required.', 'error');
    }
    try {
      if (editing.id) await adminApi.updateNavItem(editing.id, editing);
      else await adminApi.createNavItem({ ...editing, location: 'navbar' });
      toast('Menu item saved.');
      setEditing(null);
      loadItems();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  const handleDeleteItem = async (id: number) => {
    await adminApi.deleteNavItem(id);
    toast('Menu item removed.');
    loadItems();
  };

  if (cfgLoading || loadingItems) return <AdminLoading label="Loading navigation..." />;

  const topItems = items.filter((i) => !i.parent_id);

  return (
    <div>
      <AdminPageHeader
        title="Navigation & Navbar"
        description="Manage public navbar toggles, background, search placeholder, menu labels, dropdown types, nested sub-links, and item ordering."
        actions={
          <CmsSaveBar
            hasDraft={hasDraft}
            dirty={dirty}
            saving={saving}
            publishing={publishing}
            onSaveDraft={() => saveDraft()}
            onPublish={() => publish('Updated navbar settings')}
            onDiscard={discard}
            onPreview={() => setPreviewOpen(true)}
          />
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Navbar Settings */}
        <SectionCard title="Navbar Settings" className="lg:col-span-5">
          <div className="space-y-4">
            <ToggleSwitch label="Show Website Logo" checked={navCfg.show_logo} onChange={(v) => setNavCfg((p) => ({ ...p, show_logo: v }))} />
            <ToggleSwitch label="Show Website Name Text" checked={navCfg.show_site_name} onChange={(v) => setNavCfg((p) => ({ ...p, show_site_name: v }))} />
            <ToggleSwitch label="Sticky Navbar" checked={navCfg.sticky} onChange={(v) => setNavCfg((p) => ({ ...p, sticky: v }))} />
            <ToggleSwitch label="Show Search Bar" checked={navCfg.show_search} onChange={(v) => setNavCfg((p) => ({ ...p, show_search: v }))} />
            <ToggleSwitch label="Show Contact CTA Button" checked={navCfg.show_contact_button} onChange={(v) => setNavCfg((p) => ({ ...p, show_contact_button: v }))} />
            <ToggleSwitch label="Enable Mobile Drawer Menu" checked={navCfg.show_mobile_menu} onChange={(v) => setNavCfg((p) => ({ ...p, show_mobile_menu: v }))} />
            <FormField label="Search Placeholder">
              <TextInput value={navCfg.search_placeholder} onChange={(e) => setNavCfg((p) => ({ ...p, search_placeholder: e.target.value }))} />
            </FormField>
            <FormField label="Menu Alignment">
              <SelectInput value={navCfg.alignment} onChange={(e) => setNavCfg((p) => ({ ...p, alignment: e.target.value as CmsNavbarConfig['alignment'] }))}>
                <option value="left">Left (Default)</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </SelectInput>
            </FormField>
            <ColorField label="Navbar Background Override (optional)" value={navCfg.bg_color || '#FFFFFF'} onChange={(v) => setNavCfg((p) => ({ ...p, bg_color: v }))} />
          </div>
        </SectionCard>

        {/* Menu Items */}
        <SectionCard
          title="Menu Items"
          description="Published immediately on save. Supports drag reorder and nested dropdown links."
          className="lg:col-span-7"
          actions={
            <button
              type="button"
              onClick={() =>
                setEditing({
                  location: 'navbar',
                  parent_id: null,
                  label: '',
                  url: '/products',
                  target_type: 'custom',
                  dropdown_type: 'none',
                  is_external: false,
                  open_new_tab: false,
                  is_active: true,
                })
              }
              className={btnPrimary}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Menu Item
            </button>
          }
        >
          <div className="space-y-2">
            {topItems.map((item, idx) => {
              const children = items.filter((c) => c.parent_id === item.id);
              return (
                <div key={item.id} className="space-y-1.5">
                  <div
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e: DragEvent) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIdx !== null && dragIdx !== idx) moveItem(dragIdx, idx);
                      setDragIdx(null);
                    }}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white px-3 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ReorderControls index={idx} total={topItems.length} onMove={moveItem} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#171717]">{item.label}</span>
                          {item.dropdown_type !== 'none' && <StatusBadge tone="neutral">{item.dropdown_type.replace('_', ' ')}</StatusBadge>}
                          {!item.is_active && <StatusBadge tone="amber">Disabled</StatusBadge>}
                        </div>
                        <p className="truncate font-mono text-[11px] text-[#737373]">{item.url}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <ToggleSwitch
                        checked={item.is_active}
                        onChange={async (v) => {
                          await adminApi.updateNavItem(item.id, { ...item, is_active: v });
                          loadItems();
                        }}
                      />
                      <button type="button" onClick={() => setEditing({ ...item })} className={`${btnSecondary} px-2.5 py-1`}>
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDeleteItem(item.id)} className={`${btnDanger} px-2 py-1`}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {children.length > 0 && (
                    <div className="ml-8 space-y-1 border-l border-[#EAEAEA] pl-3">
                      {children.map((child) => (
                        <div key={child.id} className="flex items-center justify-between rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] px-3 py-2 text-xs">
                          <div>
                            <span className="font-medium text-[#171717]">{child.label}</span>
                            <span className="ml-2 font-mono text-[11px] text-[#737373]">{child.url}</span>
                          </div>
                          <div className="flex gap-1.5">
                            <button type="button" onClick={() => setEditing({ ...child })} className={`${btnSecondary} px-2 py-1`}>Edit</button>
                            <button type="button" onClick={() => handleDeleteItem(child.id)} className={`${btnDanger} px-1.5 py-1`}>
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      {/* Menu Item Modal */}
      <AdminModal
        open={editing !== null}
        title={editing?.id ? 'Edit Menu Item' : 'Add Menu Item'}
        onClose={() => setEditing(null)}
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={handleSaveItem} className={btnPrimary}>Save Menu Item</button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <FormField label="Quick Destination Preset">
              <SelectInput
                value=""
                onChange={(e) => {
                  const preset = DESTINATION_PRESETS.find((p) => p.url === e.target.value);
                  if (preset) {
                    setEditing({
                      ...editing,
                      url: preset.url,
                      target_type: preset.type,
                      label: editing.label || preset.label.split(' (')[0],
                    });
                  }
                }}
              >
                <option value="">Choose a preset or enter custom URL below...</option>
                {DESTINATION_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>{p.label}</option>
                ))}
              </SelectInput>
            </FormField>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Menu Label" required>
                <TextInput value={editing.label || ''} onChange={(e) => setEditing({ ...editing, label: e.target.value })} placeholder="e.g. Klub" />
              </FormField>
              <FormField label="Destination URL" required>
                <TextInput value={editing.url || ''} onChange={(e) => setEditing({ ...editing, url: e.target.value })} placeholder="/clubs or https://..." />
              </FormField>
              <FormField label="Parent Menu (for nested sub-items)">
                <SelectInput
                  value={editing.parent_id ? String(editing.parent_id) : ''}
                  onChange={(e) => setEditing({ ...editing, parent_id: e.target.value ? Number(e.target.value) : null })}
                >
                  <option value="">Top-level item</option>
                  {topItems.filter((t) => t.id !== editing.id).map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Dropdown Type">
                <SelectInput
                  value={editing.dropdown_type || 'none'}
                  onChange={(e) => setEditing({ ...editing, dropdown_type: e.target.value as AdminNavItem['dropdown_type'] })}
                >
                  <option value="none">None (Direct Link)</option>
                  <option value="custom">Custom Child Links</option>
                  <option value="catalog_master">Master Catalog Mega-Menu</option>
                  <option value="categories">Dynamic Categories</option>
                  <option value="collections">Dynamic Collections</option>
                  <option value="clubs">Dynamic Clubs &amp; National Teams</option>
                  <option value="brands">Dynamic Brands</option>
                </SelectInput>
              </FormField>
            </div>
            <div className="grid grid-cols-3 gap-4 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
              <ToggleSwitch label="Active" checked={Boolean(editing.is_active)} onChange={(v) => setEditing({ ...editing, is_active: v })} />
              <ToggleSwitch label="External URL" checked={Boolean(editing.is_external)} onChange={(v) => setEditing({ ...editing, is_external: v })} />
              <ToggleSwitch label="Open New Tab" checked={Boolean(editing.open_new_tab)} onChange={(v) => setEditing({ ...editing, open_new_tab: v })} />
            </div>
          </div>
        )}
      </AdminModal>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/" />
    </div>
  );
}
