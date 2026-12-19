import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import { useCmsConfig } from '../components/useCmsConfig';
import type { AdminPageRecord, ProductDetailConfig } from '../types';
import {
  AdminLoading,
  AdminModal,
  AdminPageHeader,
  btnDanger,
  btnPrimary,
  btnSecondary,
  CmsSaveBar,
  ConfirmDialog,
  FormField,
  SectionCard,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';
import { ImageUrlField } from '../components/MediaPickerModal';
import { RichTextEditor } from '../components/RichTextEditor';

const DEFAULT_PD_CONFIG: ProductDetailConfig = {
  show_breadcrumbs: true,
  show_price: true,
  show_description: true,
  show_specifications: true,
  show_availability: true,
  show_brand: true,
  show_club: true,
  show_size_chart: true,
  show_related_products: true,
  show_share_button: true,
  show_favorite_button: false,
  show_external_cta: false,
  show_whatsapp_button: true,
  show_image_attribution: false,
  whatsapp_cta_label: 'Order via WhatsApp',
};

export function PagesAdminPage() {
  const { toast } = useToast();
  const [pages, setPages] = useState<AdminPageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminPageRecord> | null>(null);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState<AdminPageRecord | null>(null);

  const pd = useCmsConfig('product_detail_settings', DEFAULT_PD_CONFIG);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getPages()
      .then((res) => setPages(res.pages))
      .catch((err) => toast(err.message || 'Failed to load pages.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    if (!editing?.title?.trim()) return toast('Page title is required.', 'error');
    setSaving(true);
    try {
      if (editing.id) await adminApi.updatePage(editing.id, editing);
      else await adminApi.createPage(editing);
      toast('Page saved.');
      setEditing(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || pd.loading) return <AdminLoading label="Loading pages..." />;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Public & Custom Pages"
        description="Edit existing system pages (About, Contact, Catalog, Directory pages), create custom informational pages (/page/:slug), and configure Product Detail page elements."
        actions={
          <button
            type="button"
            onClick={() =>
              setEditing({
                title: '',
                slug: '',
                nav_label: '',
                description: '',
                content_html: '<p></p>',
                cover_image_url: '',
                seo_title: '',
                seo_description: '',
                status: 'published',
                is_active: true,
                is_system: false,
                layout_settings: {},
              })
            }
            className={btnPrimary}
          >
            <Plus className="h-3.5 w-3.5" />
            Create Custom Page
          </button>
        }
      />

      {/* Pages Table */}
      <div className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAEAEA] bg-[#F8F8F8] text-[11px] font-medium uppercase tracking-wider text-[#737373]">
                <th className="px-4 py-3">Page Title</th>
                <th className="px-3 py-3">Route</th>
                <th className="px-3 py-3">Type</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {pages.map((p) => {
                const publicPath = p.is_system ? (p.slug === 'home' ? '/' : `/${p.slug}`) : `/page/${p.slug}`;
                return (
                  <tr key={p.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#171717]">{p.title}</p>
                      {p.description && <p className="max-w-md truncate text-[11px] text-[#737373]">{p.description}</p>}
                    </td>
                    <td className="px-3 py-3 font-mono text-[11px] text-[#525252]">{publicPath}</td>
                    <td className="px-3 py-3">
                      <StatusBadge tone="neutral">{p.is_system ? 'System Page' : 'Custom Page'}</StatusBadge>
                    </td>
                    <td className="px-3 py-3">
                      <StatusBadge tone={p.is_active && p.status === 'published' ? 'green' : 'amber'}>
                        {!p.is_active ? 'Disabled' : p.status}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <a
                          href={`${publicPath}?preview=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-md p-1.5 text-[#737373] hover:bg-[#F3F3F3] hover:text-[#171717]"
                          title="Open page"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button type="button" onClick={() => setEditing({ ...p })} className={`${btnSecondary} px-2.5 py-1`}>
                          Edit
                        </button>
                        {!p.is_system && (
                          <button type="button" onClick={() => setDelTarget(p)} className={`${btnDanger} px-2 py-1`}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Detail Page Element Controls */}
      <SectionCard
        title="Product Detail Page Elements (/product/:slug)"
        description="Control which elements appear on every public product detail page."
        actions={
          <CmsSaveBar
            hasDraft={pd.hasDraft}
            dirty={pd.dirty}
            saving={pd.saving}
            publishing={pd.publishing}
            onSaveDraft={() => pd.saveDraft()}
            onPublish={() => pd.publish('Updated product detail page visibility')}
            onDiscard={pd.discard}
          />
        }
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ['show_breadcrumbs', 'Breadcrumbs'],
              ['show_price', 'Product Price'],
              ['show_description', 'Product Description'],
              ['show_specifications', 'Specifications & Details Grid'],
              ['show_availability', 'Availability & Authenticity Badges'],
              ['show_brand', 'Brand Link'],
              ['show_club', 'Club / Team Link'],
              ['show_size_chart', 'Size Chart Card'],
              ['show_related_products', 'Related Items Section'],
              ['show_share_button', 'Share Button'],
              ['show_whatsapp_button', 'Order via WhatsApp CTA'],
              ['show_external_cta', 'Official Reference Link'],
              ['show_image_attribution', 'Image Attribution Caption'],
              ['show_favorite_button', 'Favorite / Save Button'],
            ] as [keyof ProductDetailConfig, string][]
          ).map(([k, label]) => (
            <ToggleSwitch
              key={k}
              label={label}
              checked={Boolean(pd.value[k])}
              onChange={(v) => pd.setValue((prev) => ({ ...prev, [k]: v }))}
            />
          ))}
        </div>
        <div className="mt-4 max-w-sm">
          <FormField label="WhatsApp CTA Label">
            <TextInput
              value={pd.value.whatsapp_cta_label}
              onChange={(e) => pd.setValue((prev) => ({ ...prev, whatsapp_cta_label: e.target.value }))}
            />
          </FormField>
        </div>
      </SectionCard>

      {/* Page Editor Modal */}
      <AdminModal
        open={editing !== null}
        title={editing?.id ? `Edit Page: ${editing.title}` : 'Create Informational Page'}
        onClose={() => setEditing(null)}
        size="xl"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" disabled={saving} onClick={handleSave} className={btnPrimary}>
              {saving ? 'Saving...' : 'Save Page'}
            </button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Page Title / Headline" required className="sm:col-span-2">
                <TextInput value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </FormField>
              <FormField label="URL Slug" hint={editing.is_system ? 'System route slug is fixed.' : 'Served at /page/:slug'}>
                <TextInput
                  disabled={Boolean(editing.is_system)}
                  value={editing.slug || ''}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  placeholder="faq or how-to-order"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Nav Label">
                <TextInput value={editing.nav_label || ''} onChange={(e) => setEditing({ ...editing, nav_label: e.target.value })} />
              </FormField>
              <FormField label="Status">
                <SelectInput value={editing.status || 'published'} onChange={(e) => setEditing({ ...editing, status: e.target.value as 'published' | 'draft' })}>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </SelectInput>
              </FormField>
              <div className="flex items-end pb-1">
                <ToggleSwitch label="Page Active" checked={Boolean(editing.is_active)} onChange={(v) => setEditing({ ...editing, is_active: v })} />
              </div>
            </div>

            <FormField label="Subtitle / Lead Description">
              <TextArea rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </FormField>

            <ImageUrlField
              label="Cover / Hero Image"
              value={editing.cover_image_url || ''}
              onChange={(url) => setEditing({ ...editing, cover_image_url: url })}
            />

            {editing.slug === 'about' && (
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-4 sm:grid-cols-4">
                {[
                  ['show_stats', 'Show Live Stats Strip'],
                  ['show_principles', 'Show Principles Cards'],
                  ['show_architecture', 'Show Universal Architecture'],
                  ['show_callout', 'Show Bottom 1sLabs CTA'],
                ].map(([k, lbl]) => (
                  <ToggleSwitch
                    key={k}
                    label={lbl}
                    checked={(editing.layout_settings?.[k] as boolean) !== false}
                    onChange={(v) =>
                      setEditing({
                        ...editing,
                        layout_settings: { ...(editing.layout_settings || {}), [k]: v },
                      })
                    }
                  />
                ))}
              </div>
            )}

            <FormField label="Rich Text Content (optional — sanitized safe HTML)" hint="For custom pages (FAQ, Shipping, Terms, Privacy) or extra editorial copy on About/Contact.">
              <RichTextEditor
                value={editing.content_html || ''}
                onChange={(html) => setEditing({ ...editing, content_html: html })}
              />
            </FormField>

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
        title={`Delete page "${delTarget?.title}"?`}
        message="This custom informational page will be permanently deleted."
        confirmLabel="Delete Page"
        danger
        onCancel={() => setDelTarget(null)}
        onConfirm={async () => {
          if (!delTarget) return;
          await adminApi.deletePage(delTarget.id);
          toast('Page deleted.');
          setDelTarget(null);
          load();
        }}
      />
    </div>
  );
}
