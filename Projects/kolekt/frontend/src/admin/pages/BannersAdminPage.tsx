import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../api';
import { useCmsConfig } from '../components/useCmsConfig';
import type { AdminBannerRecord, CmsBannerSettings } from '../types';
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
  ReorderControls,
  SectionCard,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
  useToast,
} from '../components/AdminUI';
import { ImageUrlField } from '../components/MediaPickerModal';
import { PreviewDrawer } from '../components/PreviewDrawer';

const DEFAULT_BANNER_SETTINGS: CmsBannerSettings = {
  autoplay: true,
  interval_ms: 5000,
  show_arrows: true,
  show_indicators: true,
  banner_height: '540px',
  mobile_height: '300px',
};

const EMPTY_BANNER: Partial<AdminBannerRecord> = {
  eyebrow: '',
  headline: '',
  description: '',
  image_url: '',
  mobile_image_url: '',
  link_url: '/products',
  cta_label: '',
  show_overlay: true,
  text_align: 'left',
  overlay_opacity: 75,
  banner_height: '540px',
  image_position: 'center 45%',
  sort_order: 0,
  is_active: true,
  start_date: '',
  end_date: '',
};

export function BannersAdminPage() {
  const { toast } = useToast();
  const { value: settings, setValue: setSettings, hasDraft, dirty, loading: cfgLoading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('banner_settings', DEFAULT_BANNER_SETTINGS);

  const [banners, setBanners] = useState<AdminBannerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<AdminBannerRecord> | null>(null);
  const [delTarget, setDelTarget] = useState<AdminBannerRecord | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    adminApi
      .getBanners()
      .then((res) => setBanners(res.banners))
      .catch((err) => toast(err.message || 'Failed to load banners.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const moveBanner = async (from: number, to: number) => {
    if (to < 0 || to >= banners.length) return;
    const next = [...banners];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setBanners(next);
    await adminApi.reorderBanners(next.map((b) => b.id));
    toast('Banner order updated.');
  };

  const handleSave = async () => {
    if (!editing?.headline?.trim() || !editing.image_url?.trim()) {
      return toast('Headline and desktop image are required.', 'error');
    }
    try {
      if (editing.id) await adminApi.updateBanner(editing.id, editing);
      else await adminApi.createBanner(editing);
      toast('Banner saved.');
      setEditing(null);
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Save failed.', 'error');
    }
  };

  if (cfgLoading || loading) return <AdminLoading label="Loading banners..." />;

  return (
    <div>
      <AdminPageHeader
        title="Banners & Carousel"
        description="Manage homepage hero slides, responsive images, text overlay styling, scheduling dates, and carousel behavior."
        actions={
          <>
            <CmsSaveBar
              hasDraft={hasDraft}
              dirty={dirty}
              saving={saving}
              publishing={publishing}
              onSaveDraft={() => saveDraft()}
              onPublish={() => publish('Updated banner carousel settings')}
              onDiscard={discard}
              onPreview={() => setPreviewOpen(true)}
            />
            <button type="button" onClick={() => setEditing({ ...EMPTY_BANNER })} className={btnPrimary}>
              <Plus className="h-3.5 w-3.5" />
              Add Banner
            </button>
          </>
        }
      />

      {/* Global Carousel Settings */}
      <SectionCard title="Carousel Playback Settings" className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <ToggleSwitch label="Autoplay" checked={settings.autoplay} onChange={(v) => setSettings((p) => ({ ...p, autoplay: v }))} />
          <ToggleSwitch label="Show Arrows" checked={settings.show_arrows} onChange={(v) => setSettings((p) => ({ ...p, show_arrows: v }))} />
          <ToggleSwitch label="Show Dots" checked={settings.show_indicators} onChange={(v) => setSettings((p) => ({ ...p, show_indicators: v }))} />
          <FormField label="Slide Interval (ms)">
            <TextInput type="number" min={1500} step={500} value={settings.interval_ms} onChange={(e) => setSettings((p) => ({ ...p, interval_ms: Number(e.target.value) }))} />
          </FormField>
          <FormField label="Desktop Height">
            <TextInput value={settings.banner_height} onChange={(e) => setSettings((p) => ({ ...p, banner_height: e.target.value }))} placeholder="540px" />
          </FormField>
          <FormField label="Mobile Min Height">
            <TextInput value={settings.mobile_height} onChange={(e) => setSettings((p) => ({ ...p, mobile_height: e.target.value }))} placeholder="300px" />
          </FormField>
        </div>
      </SectionCard>

      {/* Banners List */}
      <div className="space-y-3">
        {banners.map((b, idx) => (
          <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EAEAEA] bg-white p-4">
            <div className="flex min-w-0 items-center gap-3">
              <ReorderControls index={idx} total={banners.length} onMove={moveBanner} />
              <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#F8F8F8]">
                <img src={b.image_url} alt={b.headline} className="h-full w-full object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-semibold text-[#171717]">{b.headline}</h3>
                  <StatusBadge tone={b.is_active ? 'green' : 'neutral'}>{b.is_active ? 'Active' : 'Disabled'}</StatusBadge>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#737373]">
                  {b.eyebrow ? `${b.eyebrow} · ` : ''}
                  {b.link_url || 'No link'}
                  {b.start_date || b.end_date ? ` · Scheduled` : ''}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setEditing({ ...b, start_date: b.start_date?.slice(0, 16) || '', end_date: b.end_date?.slice(0, 16) || '' })} className={btnSecondary}>
                Edit
              </button>
              <button type="button" onClick={() => setDelTarget(b)} className={`${btnDanger} p-2`}>
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <AdminModal
        open={editing !== null}
        title={editing?.id ? 'Edit Banner Slide' : 'New Banner Slide'}
        onClose={() => setEditing(null)}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button>
            <button type="button" onClick={handleSave} className={btnPrimary}>Save Banner</button>
          </>
        }
      >
        {editing && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Eyebrow">
                <TextInput value={editing.eyebrow || ''} onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })} placeholder="Football Jersey Archive" />
              </FormField>
              <FormField label="Headline" required>
                <TextInput value={editing.headline || ''} onChange={(e) => setEditing({ ...editing, headline: e.target.value })} />
              </FormField>
            </div>
            <FormField label="Subtitle / Description">
              <TextArea rows={2} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </FormField>
            <ImageUrlField label="Desktop Banner Image *" value={editing.image_url || ''} onChange={(url) => setEditing({ ...editing, image_url: url })} />
            <ImageUrlField label="Mobile Banner Image (optional)" value={editing.mobile_image_url || ''} onChange={(url) => setEditing({ ...editing, mobile_image_url: url })} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Destination URL">
                <TextInput value={editing.link_url || ''} onChange={(e) => setEditing({ ...editing, link_url: e.target.value })} placeholder="/products" />
              </FormField>
              <FormField label="CTA Button Label (optional)" hint="Leave empty for text-only editorial banner.">
                <TextInput value={editing.cta_label || ''} onChange={(e) => setEditing({ ...editing, cta_label: e.target.value })} />
              </FormField>
              <FormField label="Text Alignment">
                <SelectInput value={editing.text_align || 'left'} onChange={(e) => setEditing({ ...editing, text_align: e.target.value as 'left' | 'center' | 'right' })}>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </SelectInput>
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField label="Overlay Scrim Opacity (%)">
                <TextInput type="number" min={0} max={100} value={editing.overlay_opacity ?? 75} onChange={(e) => setEditing({ ...editing, overlay_opacity: Number(e.target.value) })} />
              </FormField>
              <FormField label="Image Focal Position">
                <TextInput value={editing.image_position || 'center 45%'} onChange={(e) => setEditing({ ...editing, image_position: e.target.value })} placeholder="center 45%" />
              </FormField>
              <FormField label="Banner Height Override">
                <TextInput value={editing.banner_height || '540px'} onChange={(e) => setEditing({ ...editing, banner_height: e.target.value })} />
              </FormField>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Schedule Start (optional)">
                <TextInput type="datetime-local" value={editing.start_date || ''} onChange={(e) => setEditing({ ...editing, start_date: e.target.value })} />
              </FormField>
              <FormField label="Schedule End (optional)">
                <TextInput type="datetime-local" value={editing.end_date || ''} onChange={(e) => setEditing({ ...editing, end_date: e.target.value })} />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4 rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-3">
              <ToggleSwitch label="Active" checked={Boolean(editing.is_active)} onChange={(v) => setEditing({ ...editing, is_active: v })} />
              <ToggleSwitch label="Show Text Overlay" checked={editing.show_overlay !== false} onChange={(v) => setEditing({ ...editing, show_overlay: v })} />
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={delTarget !== null}
        title={`Delete banner "${delTarget?.headline}"?`}
        message="This banner slide will be removed from the homepage carousel."
        confirmLabel="Delete Banner"
        danger
        onCancel={() => setDelTarget(null)}
        onConfirm={async () => {
          if (!delTarget) return;
          await adminApi.deleteBanner(delTarget.id);
          toast('Banner deleted.');
          setDelTarget(null);
          load();
        }}
      />

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/" />
    </div>
  );
}
