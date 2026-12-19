import { useState, type DragEvent } from 'react';
import { Monitor, Plus, Smartphone, Trash2 } from 'lucide-react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { HomepageSection, HomepageSectionType } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  CmsSaveBar,
  FormField,
  ReorderControls,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';
import { ImageUrlField } from '../components/MediaPickerModal';

const DEFAULT_SECTIONS: HomepageSection[] = [
  {
    id: 'hero-banner',
    type: 'hero_banner',
    name: 'Hero Banner',
    enabled: true,
    show_heading: false,
    title: '',
    subtitle: '',
    description: '',
    cta_label: '',
    cta_url: '/products',
    show_cta: false,
    source: 'banners',
    layout: 'carousel',
    item_limit: 5,
    bg_style: 'default',
    desktop_visible: true,
    mobile_visible: true,
    settings: {},
  },
];

const SECTION_TYPE_OPTIONS: { value: HomepageSectionType; label: string; defaultTitle: string }[] = [
  { value: 'hero_banner', label: 'Hero Banner (Banners Module)', defaultTitle: '' },
  { value: 'image_banner', label: 'Image Promotional Banner', defaultTitle: 'Seasonal Archive' },
  { value: 'featured_products', label: 'Featured Products', defaultTitle: 'Featured Jerseys' },
  { value: 'product_grid', label: 'Product Grid', defaultTitle: 'Selected Jerseys' },
  { value: 'latest_products', label: 'Latest Products', defaultTitle: 'Recently Added' },
  { value: 'category_grid', label: 'Category Grid', defaultTitle: 'Categories' },
  { value: 'brand_grid', label: 'Brand Grid', defaultTitle: 'Brands & Manufacturers' },
  { value: 'club_grid', label: 'Club / National Team Grid', defaultTitle: 'Explore Clubs' },
  { value: 'collection_grid', label: 'Collections Grid', defaultTitle: 'Popular Collections' },
  { value: 'text_content', label: 'Text Content Block', defaultTitle: 'Editorial Note' },
  { value: 'image_and_text', label: 'Image & Text Split', defaultTitle: 'Archive Spotlight' },
  { value: 'promo_cta', label: 'Promotional CTA Banner', defaultTitle: 'Need Sizing Advice?' },
  { value: 'faq', label: 'FAQ Accordion', defaultTitle: 'Frequently Asked Questions' },
  { value: 'custom_links', label: 'Custom Links Directory', defaultTitle: 'Quick Links' },
];

export function HomepageSectionsPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('homepage_sections', DEFAULT_SECTIONS);
  const [editing, setEditing] = useState<HomepageSection | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newType, setNewType] = useState<HomepageSectionType>('promo_cta');
  const [newName, setNewName] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) return <AdminLoading label="Loading homepage sections..." />;

  const moveSection = (from: number, to: number) => {
    if (to < 0 || to >= value.length) return;
    setValue((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const handleDrop = (targetIdx: number, e: DragEvent) => {
    e.preventDefault();
    if (dragIdx !== null && dragIdx !== targetIdx) {
      moveSection(dragIdx, targetIdx);
    }
    setDragIdx(null);
  };

  const createSection = () => {
    const meta = SECTION_TYPE_OPTIONS.find((o) => o.value === newType)!;
    const id = `${newType.replace(/_/g, '-')}-${Date.now().toString(36)}`;
    const sec: HomepageSection = {
      id,
      type: newType,
      name: newName.trim() || meta.label,
      enabled: true,
      show_heading: newType !== 'hero_banner' && newType !== 'image_banner',
      title: meta.defaultTitle,
      subtitle: '',
      description: '',
      cta_label: 'Explore',
      cta_url: '/products',
      show_cta: true,
      source: newType === 'latest_products' ? 'recent' : newType === 'featured_products' ? 'featured' : 'default',
      layout: newType === 'club_grid' ? 'grid-6' : 'grid-4',
      item_limit: 8,
      bg_style: 'default',
      desktop_visible: true,
      mobile_visible: true,
      settings: {},
    };
    setValue((prev) => [...prev, sec]);
    setAddOpen(false);
    setNewName('');
    setEditing(sec);
  };

  const updateEditingField = <K extends keyof HomepageSection>(k: K, val: HomepageSection[K]) => {
    setEditing((prev) => (prev ? { ...prev, [k]: val } : prev));
  };

  const updateSetting = (key: string, val: unknown) => {
    setEditing((prev) => (prev ? { ...prev, settings: { ...(prev.settings || {}), [key]: val } } : prev));
  };

  const saveModal = () => {
    if (!editing) return;
    setValue((prev) => prev.map((s) => (s.id === editing.id ? editing : s)));
    setEditing(null);
  };

  return (
    <div>
      <AdminPageHeader
        title="Homepage Sections"
        description="Drag to reorder sections, toggle visibility cleanly without blank gaps, rename headings, adjust item counts, or add controlled reusable sections."
        actions={
          <>
            <button type="button" onClick={() => setAddOpen(true)} className={btnSecondary}>
              <Plus className="h-3.5 w-3.5" />
              Add Section
            </button>
            <CmsSaveBar
              hasDraft={hasDraft}
              dirty={dirty}
              saving={saving}
              publishing={publishing}
              onSaveDraft={() => saveDraft()}
              onPublish={() => publish('Updated homepage sections layout')}
              onDiscard={discard}
              onPreview={() => setPreviewOpen(true)}
            />
          </>
        }
      />

      <div className="space-y-2.5">
        {value.map((sec, idx) => (
          <div
            key={sec.id}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => handleDrop(idx, e)}
            className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-white px-4 py-3.5 transition-colors ${
              dragIdx === idx ? 'border-[#171717] opacity-60' : 'border-[#EAEAEA]'
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <ReorderControls index={idx} total={value.length} onMove={moveSection} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[#171717]">{sec.name}</span>
                  <StatusBadge tone="neutral">{sec.type.replace(/_/g, ' ')}</StatusBadge>
                  {!sec.enabled && <StatusBadge tone="amber">Hidden</StatusBadge>}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#737373]">
                  {sec.title ? `Title: "${sec.title}"` : 'No visible heading'}
                  {sec.item_limit ? ` · Max ${sec.item_limit} items` : ''}
                  {sec.cta_url ? ` · Link: ${sec.cta_url}` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 text-[11px] text-[#737373] sm:inline-flex">
                <Monitor className={`h-3.5 w-3.5 ${sec.desktop_visible ? 'text-[#171717]' : 'text-[#D4D4D4]'}`} />
                <Smartphone className={`h-3.5 w-3.5 ${sec.mobile_visible ? 'text-[#171717]' : 'text-[#D4D4D4]'}`} />
              </span>

              <ToggleSwitch
                checked={sec.enabled}
                onChange={(v) =>
                  setValue((prev) => prev.map((s) => (s.id === sec.id ? { ...s, enabled: v } : s)))
                }
              />

              <button type="button" onClick={() => setEditing(JSON.parse(JSON.stringify(sec)))} className={`${btnSecondary} px-3 py-1.5`}>
                Configure
              </button>

              <button
                type="button"
                onClick={() => setValue((prev) => prev.filter((s) => s.id !== sec.id))}
                title="Remove section"
                className={`${btnDanger} px-2 py-1.5`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Section Modal */}
      <AdminModal
        open={addOpen}
        title="Add Controlled Homepage Section"
        description="Choose a verified layout block to append to the homepage draft."
        onClose={() => setAddOpen(false)}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setAddOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={createSection} className={btnPrimary}>Add Section</button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Section Type" required>
            <SelectInput value={newType} onChange={(e) => setNewType(e.target.value as HomepageSectionType)}>
              {SECTION_TYPE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </SelectInput>
          </FormField>
          <FormField label="Internal Section Name">
            <TextInput value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Summer Drop Promo" />
          </FormField>
        </div>
      </AdminModal>

      {/* Configure Section Modal */}
      <AdminModal
        open={editing !== null}
        title={editing ? `Configure: ${editing.name}` : 'Configure Section'}
        onClose={() => setEditing(null)}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={saveModal} className={btnPrimary}>Apply to Draft</button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Internal Name" required>
                <TextInput value={editing.name} onChange={(e) => updateEditingField('name', e.target.value)} />
              </FormField>
              <FormField label="Background Style">
                <SelectInput value={editing.bg_style} onChange={(e) => updateEditingField('bg_style', e.target.value as HomepageSection['bg_style'])}>
                  <option value="default">Default Surface</option>
                  <option value="subtle">Subtle Neutral (#F8F8F8)</option>
                  <option value="dark">High-Contrast Dark (#171717)</option>
                </SelectInput>
              </FormField>
              <FormField label="Public Section Title">
                <TextInput value={editing.title} onChange={(e) => updateEditingField('title', e.target.value)} />
              </FormField>
              <FormField label="Subtitle">
                <TextInput value={editing.subtitle} onChange={(e) => updateEditingField('subtitle', e.target.value)} />
              </FormField>
            </div>

            <FormField label="Description (optional body text)">
              <TextArea rows={2} value={editing.description} onChange={(e) => updateEditingField('description', e.target.value)} />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="CTA Label">
                <TextInput value={editing.cta_label} onChange={(e) => updateEditingField('cta_label', e.target.value)} />
              </FormField>
              <FormField label="CTA Destination">
                <TextInput value={editing.cta_url} onChange={(e) => updateEditingField('cta_url', e.target.value)} placeholder="/products" />
              </FormField>
              <FormField label="Max Items">
                <TextInput type="number" min={1} max={24} value={editing.item_limit} onChange={(e) => updateEditingField('item_limit', Number(e.target.value))} />
              </FormField>
            </div>

            {/* Extra fields for controlled content sections */}
            {(editing.type === 'image_banner' || editing.type === 'image_and_text') && (
              <ImageUrlField
                label="Section Image"
                value={String(editing.settings?.image_url || '')}
                onChange={(url) => updateSetting('image_url', url)}
              />
            )}

            {editing.type === 'product_grid' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Product Source">
                  <SelectInput value={editing.source} onChange={(e) => updateEditingField('source', e.target.value)}>
                    <option value="featured">Featured Products</option>
                    <option value="recent">Newest Products</option>
                  </SelectInput>
                </FormField>
                <FormField label="Grid Layout">
                  <SelectInput value={editing.layout} onChange={(e) => updateEditingField('layout', e.target.value)}>
                    <option value="grid-4">4 Columns</option>
                    <option value="grid-3">3 Columns</option>
                  </SelectInput>
                </FormField>
              </div>
            )}

            {editing.type === 'club_grid' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Source">
                  <SelectInput value={editing.source} onChange={(e) => updateEditingField('source', e.target.value)}>
                    <option value="clubs">Football Clubs</option>
                    <option value="national_teams">National Teams</option>
                  </SelectInput>
                </FormField>
                <FormField label="Grid Columns">
                  <SelectInput value={editing.layout} onChange={(e) => updateEditingField('layout', e.target.value)}>
                    <option value="grid-7">7 Columns</option>
                    <option value="grid-9">9 Columns</option>
                    <option value="grid-6">6 Columns</option>
                  </SelectInput>
                </FormField>
              </div>
            )}

            {editing.type === 'faq' && (
              <FormField label="FAQ Items (JSON array of {q, a})" hint='Example: [{"q":"Are jerseys authentic?","a":"Yes, curated verified stock."}]'>
                <TextArea
                  rows={4}
                  value={JSON.stringify(editing.settings?.items || [{ q: 'How do I order a jersey?', a: 'Select your size and click Order via WhatsApp.' }], null, 2)}
                  onChange={(e) => {
                    try {
                      updateSetting('items', JSON.parse(e.target.value));
                    } catch {
                      // allow typing
                    }
                  }}
                  className="font-mono"
                />
              </FormField>
            )}

            {editing.type === 'custom_links' && (
              <FormField label="Links (JSON array of {label, url})">
                <TextArea
                  rows={4}
                  value={JSON.stringify(editing.settings?.links || [{ label: 'Browse All Jerseys', url: '/products' }], null, 2)}
                  onChange={(e) => {
                    try {
                      updateSetting('links', JSON.parse(e.target.value));
                    } catch {
                      // allow typing
                    }
                  }}
                  className="font-mono"
                />
              </FormField>
            )}

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 sm:grid-cols-3">
              <ToggleSwitch label="Enabled" checked={editing.enabled} onChange={(v) => updateEditingField('enabled', v)} />
              <ToggleSwitch label="Show Heading" checked={editing.show_heading} onChange={(v) => updateEditingField('show_heading', v)} />
              <ToggleSwitch label="Show CTA Link" checked={editing.show_cta} onChange={(v) => updateEditingField('show_cta', v)} />
              <ToggleSwitch label="Show on Desktop" checked={editing.desktop_visible} onChange={(v) => updateEditingField('desktop_visible', v)} />
              <ToggleSwitch label="Show on Mobile" checked={editing.mobile_visible} onChange={(v) => updateEditingField('mobile_visible', v)} />
            </div>
          </div>
        )}
      </AdminModal>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/" />
    </div>
  );
}
