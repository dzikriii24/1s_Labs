import { useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { FooterColumn, FooterConfig } from '../types';
import {
  AdminLoading,
  AdminPageHeader,
  btnDanger,
  btnSecondary,
  CmsSaveBar,
  ColorField,
  FormField,
  SectionCard,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';

const DEFAULT_FOOTER: FooterConfig = {
  enabled: true,
  show_logo: true,
  description: 'A better way to showcase your products. A minimalist digital product catalog crafted for clean discovery.',
  copyright_text: 'KOLEKT. All rights reserved.',
  powered_by_text: '1sLabs',
  powered_by_url: 'https://1slabs.my.id',
  bg_color: '',
  text_color: '',
  show_contact_info: true,
  show_social_links: true,
  columns: [],
};

export function FooterAdminPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('footer', DEFAULT_FOOTER);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) return <AdminLoading label="Loading footer settings..." />;

  const addColumn = () => {
    const col: FooterColumn = {
      id: `col-${Date.now().toString(36)}`,
      title: 'New Column',
      enabled: true,
      links: [{ label: 'Browse Catalog', url: '/products', is_external: false }],
    };
    setValue((p) => ({ ...p, columns: [...p.columns, col] }));
  };

  const moveColumn = (from: number, to: number) => {
    if (to < 0 || to >= value.columns.length) return;
    setValue((p) => {
      const next = [...p.columns];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return { ...p, columns: next };
    });
  };

  return (
    <div>
      <AdminPageHeader
        title="Footer Management"
        description="Configure footer visibility, description, copyright, powered-by attribution, colors, link columns, and contact/social display."
        actions={
          <CmsSaveBar
            hasDraft={hasDraft}
            dirty={dirty}
            saving={saving}
            publishing={publishing}
            onSaveDraft={() => saveDraft()}
            onPublish={() => publish('Updated footer configuration')}
            onDiscard={discard}
            onPreview={() => setPreviewOpen(true)}
          />
        }
      />

      <div className="space-y-6">
        <SectionCard title="General Footer Settings">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <ToggleSwitch label="Enable Footer" checked={value.enabled} onChange={(v) => setValue((p) => ({ ...p, enabled: v }))} />
            <ToggleSwitch label="Show Logo" checked={value.show_logo} onChange={(v) => setValue((p) => ({ ...p, show_logo: v }))} />
            <ToggleSwitch label="Show Contact Info" checked={value.show_contact_info} onChange={(v) => setValue((p) => ({ ...p, show_contact_info: v }))} />
            <ToggleSwitch label="Show Social Links" checked={value.show_social_links} onChange={(v) => setValue((p) => ({ ...p, show_social_links: v }))} />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Footer Description" className="sm:col-span-2">
              <TextArea rows={2} value={value.description} onChange={(e) => setValue((p) => ({ ...p, description: e.target.value }))} />
            </FormField>
            <FormField label="Copyright Text (year prepended automatically)">
              <TextInput value={value.copyright_text} onChange={(e) => setValue((p) => ({ ...p, copyright_text: e.target.value }))} />
            </FormField>
            <FormField label="Powered By Text">
              <TextInput value={value.powered_by_text} onChange={(e) => setValue((p) => ({ ...p, powered_by_text: e.target.value }))} />
            </FormField>
            <FormField label="Powered By URL">
              <TextInput value={value.powered_by_url} onChange={(e) => setValue((p) => ({ ...p, powered_by_url: e.target.value }))} />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <ColorField label="Background Override" value={value.bg_color || '#F8F8F8'} onChange={(v) => setValue((p) => ({ ...p, bg_color: v }))} />
              <ColorField label="Text Override" value={value.text_color || '#737373'} onChange={(v) => setValue((p) => ({ ...p, text_color: v }))} />
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Footer Link Columns"
          actions={
            <button type="button" onClick={addColumn} className={btnSecondary}>
              <Plus className="h-3.5 w-3.5" />
              Add Column
            </button>
          }
        >
          <div className="space-y-4">
            {value.columns.map((col, colIdx) => (
              <div key={col.id} className="rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button type="button" disabled={colIdx === 0} onClick={() => moveColumn(colIdx, colIdx - 1)} className="rounded p-1 hover:bg-white disabled:opacity-30">
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" disabled={colIdx === value.columns.length - 1} onClick={() => moveColumn(colIdx, colIdx + 1)} className="rounded p-1 hover:bg-white disabled:opacity-30">
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <TextInput
                      value={col.title}
                      onChange={(e) =>
                        setValue((p) => ({
                          ...p,
                          columns: p.columns.map((c, i) => (i === colIdx ? { ...c, title: e.target.value } : c)),
                        }))
                      }
                      className="max-w-[200px] font-semibold"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <ToggleSwitch
                      label="Enabled"
                      checked={col.enabled}
                      onChange={(v) =>
                        setValue((p) => ({
                          ...p,
                          columns: p.columns.map((c, i) => (i === colIdx ? { ...c, enabled: v } : c)),
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => setValue((p) => ({ ...p, columns: p.columns.filter((_, i) => i !== colIdx) }))}
                      className={`${btnDanger} p-1.5`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {col.links.map((lnk, lIdx) => (
                    <div key={lIdx} className="grid grid-cols-12 items-center gap-2">
                      <TextInput
                        value={lnk.label}
                        onChange={(e) =>
                          setValue((p) => ({
                            ...p,
                            columns: p.columns.map((c, i) =>
                              i === colIdx ? { ...c, links: c.links.map((l, j) => (j === lIdx ? { ...l, label: e.target.value } : l)) } : c
                            ),
                          }))
                        }
                        placeholder="Link label"
                        className="col-span-5"
                      />
                      <TextInput
                        value={lnk.url}
                        onChange={(e) =>
                          setValue((p) => ({
                            ...p,
                            columns: p.columns.map((c, i) =>
                              i === colIdx ? { ...c, links: c.links.map((l, j) => (j === lIdx ? { ...l, url: e.target.value } : l)) } : c
                            ),
                          }))
                        }
                        placeholder="/path or https://..."
                        className="col-span-5"
                      />
                      <label className="col-span-1 flex items-center justify-center gap-1 text-[10px] text-[#737373]" title="External link">
                        <input
                          type="checkbox"
                          checked={Boolean(lnk.is_external)}
                          onChange={(e) =>
                            setValue((p) => ({
                              ...p,
                              columns: p.columns.map((c, i) =>
                                i === colIdx ? { ...c, links: c.links.map((l, j) => (j === lIdx ? { ...l, is_external: e.target.checked } : l)) } : c
                              ),
                            }))
                          }
                        />
                        Ext
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setValue((p) => ({
                            ...p,
                            columns: p.columns.map((c, i) => (i === colIdx ? { ...c, links: c.links.filter((_, j) => j !== lIdx) } : c)),
                          }))
                        }
                        className="col-span-1 flex justify-center text-[#A3A3A3] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      setValue((p) => ({
                        ...p,
                        columns: p.columns.map((c, i) =>
                          i === colIdx ? { ...c, links: [...c.links, { label: '', url: '/', is_external: false }] } : c
                        ),
                      }))
                    }
                    className={`${btnSecondary} mt-1 px-2.5 py-1`}
                  >
                    <Plus className="h-3 w-3" />
                    Add Link
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/" />
    </div>
  );
}
