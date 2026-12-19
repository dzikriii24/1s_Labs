import { useState } from 'react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { CmsIdentityConfig } from '../types';
import { AdminLoading, AdminPageHeader, CmsSaveBar, FormField, SectionCard, TextArea, TextInput } from '../components/AdminUI';
import { ImageUrlField } from '../components/MediaPickerModal';
import { PreviewDrawer } from '../components/PreviewDrawer';

const DEFAULT_IDENTITY: CmsIdentityConfig = {
  site_name: 'KOLEKT',
  site_short_name: 'KOLEKT',
  site_description: 'Explore football jerseys from iconic clubs and national teams, all in one minimalist digital product catalog. Powered by 1sLabs.',
  site_tagline: 'A better way to showcase your products.',
  logo_main: '/images/logo-kolekt.png',
  logo_dark: '/images/logo-kolekt.png',
  logo_light: '/images/logo-kolekt.png',
  logo_mobile: '/images/logo-kolekt.png',
  favicon_url: '/images/favicon.png',
  og_image_url: '/images/hero-editorial.jpg',
  copyright_text: 'KOLEKT. All rights reserved.',
  powered_by_text: '1sLabs',
  powered_by_url: 'https://1slabs.my.id',
};

export function IdentitySettingsPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('identity', DEFAULT_IDENTITY);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) return <AdminLoading label="Loading identity settings..." />;

  const setField = <K extends keyof CmsIdentityConfig>(k: K, v: CmsIdentityConfig[K]) => {
    setValue((p) => ({ ...p, [k]: v }));
  };

  return (
    <div>
      <AdminPageHeader
        title="Website Identity"
        description="Configure brand name, tagline, logos, favicon, Open Graph image, copyright, and powered-by attribution across the public website."
        actions={
          <CmsSaveBar
            hasDraft={hasDraft}
            dirty={dirty}
            saving={saving}
            publishing={publishing}
            onSaveDraft={() => saveDraft()}
            onPublish={() => publish('Updated website identity')}
            onDiscard={discard}
            onPreview={() => setPreviewOpen(true)}
          />
        }
      />

      <div className="space-y-6">
        <SectionCard title="Brand Details">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Website Name" required>
              <TextInput value={value.site_name} onChange={(e) => setField('site_name', e.target.value)} />
            </FormField>
            <FormField label="Short Name">
              <TextInput value={value.site_short_name} onChange={(e) => setField('site_short_name', e.target.value)} />
            </FormField>
            <FormField label="Tagline" className="sm:col-span-2">
              <TextInput value={value.site_tagline} onChange={(e) => setField('site_tagline', e.target.value)} />
            </FormField>
            <FormField label="Website Description" className="sm:col-span-2">
              <TextArea rows={3} value={value.site_description} onChange={(e) => setField('site_description', e.target.value)} />
            </FormField>
          </div>
        </SectionCard>

        <SectionCard title="Logos & Brand Assets">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <ImageUrlField label="Main Logo" value={value.logo_main} onChange={(u) => setField('logo_main', u)} hint="Displayed in Desktop Navbar and Footer." />
            <ImageUrlField label="Mobile Logo" value={value.logo_mobile} onChange={(u) => setField('logo_mobile', u)} hint="Displayed inside mobile slide-over menu." />
            <ImageUrlField label="Dark Logo (for light backgrounds)" value={value.logo_dark} onChange={(u) => setField('logo_dark', u)} />
            <ImageUrlField label="Light Logo (for dark backgrounds)" value={value.logo_light} onChange={(u) => setField('logo_light', u)} />
            <ImageUrlField label="Favicon (PNG/ICO)" value={value.favicon_url} onChange={(u) => setField('favicon_url', u)} />
            <ImageUrlField label="Default Open Graph Image" value={value.og_image_url} onChange={(u) => setField('og_image_url', u)} />
          </div>
        </SectionCard>

        <SectionCard title="Attribution & Copyright">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Copyright Text">
              <TextInput value={value.copyright_text} onChange={(e) => setField('copyright_text', e.target.value)} />
            </FormField>
            <FormField label="Powered By Label">
              <TextInput value={value.powered_by_text} onChange={(e) => setField('powered_by_text', e.target.value)} />
            </FormField>
            <FormField label="Powered By URL">
              <TextInput value={value.powered_by_url} onChange={(e) => setField('powered_by_url', e.target.value)} />
            </FormField>
          </div>
        </SectionCard>
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/" />
    </div>
  );
}
