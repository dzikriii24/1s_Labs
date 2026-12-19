import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { SeoConfig } from '../types';
import { AdminLoading, AdminPageHeader, btnSecondary, CmsSaveBar, FormField, SectionCard, SelectInput, TextArea, TextInput, ToggleSwitch } from '../components/AdminUI';
import { ImageUrlField } from '../components/MediaPickerModal';

const DEFAULT_SEO: SeoConfig = {
  default_title: 'KOLEKT — Your Club. Your Colors.',
  title_template: '%s — KOLEKT',
  meta_description: 'Explore football jerseys from iconic clubs and national teams in a minimalist digital product catalog. Powered by 1sLabs.',
  og_title: 'KOLEKT — Your Club. Your Colors.',
  og_description: 'Explore football jerseys from iconic clubs and national teams, all in one collection. Powered by 1sLabs.',
  og_image: 'https://kolekt.1slabs.my.id/images/hero-editorial.jpg',
  canonical_base_url: 'https://kolekt.1slabs.my.id',
  robots: 'index, follow',
  sitemap_enabled: true,
  product_json_ld_enabled: true,
};

export function SeoSettingsPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('seo', DEFAULT_SEO);
  const [sampleTitle, setSampleTitle] = useState('All Products');

  if (loading) return <AdminLoading />;

  const setField = <K extends keyof SeoConfig>(k: K, v: SeoConfig[K]) => setValue((p) => ({ ...p, [k]: v }));
  const renderedTitle = value.title_template.replace('%s', sampleTitle || 'KOLEKT');

  return (
    <div>
      <AdminPageHeader
        title="SEO Settings"
        description="Manage global meta tags, Open Graph defaults, canonical URLs, dynamic XML sitemap, and Product JSON-LD structured data."
        actions={
          <>
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className={btnSecondary}>
              View sitemap.xml
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <CmsSaveBar
              hasDraft={hasDraft}
              dirty={dirty}
              saving={saving}
              publishing={publishing}
              onSaveDraft={() => saveDraft()}
              onPublish={() => publish('Updated SEO configuration')}
              onDiscard={discard}
            />
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <SectionCard title="Title & Meta Tags">
            <div className="space-y-4">
              <FormField label="Default Homepage Title">
                <TextInput value={value.default_title} onChange={(e) => setField('default_title', e.target.value)} />
              </FormField>
              <FormField label="Title Template" hint="Use %s where the page or product name should appear.">
                <TextInput value={value.title_template} onChange={(e) => setField('title_template', e.target.value)} placeholder="%s — KOLEKT" />
              </FormField>
              <FormField label="Default Meta Description">
                <TextArea rows={3} value={value.meta_description} onChange={(e) => setField('meta_description', e.target.value)} />
              </FormField>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Canonical Base URL">
                  <TextInput value={value.canonical_base_url} onChange={(e) => setField('canonical_base_url', e.target.value)} />
                </FormField>
                <FormField label="Robots Directive">
                  <SelectInput value={value.robots} onChange={(e) => setField('robots', e.target.value)}>
                    <option value="index, follow">index, follow (Public)</option>
                    <option value="noindex, nofollow">noindex, nofollow (Private)</option>
                  </SelectInput>
                </FormField>
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Open Graph & Structured Data">
            <div className="space-y-4">
              <FormField label="Open Graph Title">
                <TextInput value={value.og_title} onChange={(e) => setField('og_title', e.target.value)} />
              </FormField>
              <FormField label="Open Graph Description">
                <TextArea rows={2} value={value.og_description} onChange={(e) => setField('og_description', e.target.value)} />
              </FormField>
              <ImageUrlField label="Open Graph Image" value={value.og_image} onChange={(u) => setField('og_image', u)} />
              <div className="space-y-3 border-t border-[#EAEAEA] pt-4">
                <ToggleSwitch label="Enable Dynamic /sitemap.xml" checked={value.sitemap_enabled} onChange={(v) => setField('sitemap_enabled', v)} />
                <ToggleSwitch label="Inject Product JSON-LD Structured Data" description="Emits factual Schema.org Product metadata on product detail pages." checked={value.product_json_ld_enabled} onChange={(v) => setField('product_json_ld_enabled', v)} />
              </div>
            </div>
          </SectionCard>
        </div>

        {/* Search Snippet Preview */}
        <div className="lg:col-span-5">
          <SectionCard title="Search Engine Snippet Preview">
            <FormField label="Test Page Title" className="mb-4">
              <TextInput value={sampleTitle} onChange={(e) => setSampleTitle(e.target.value)} />
            </FormField>
            <div className="rounded-xl border border-[#EAEAEA] bg-white p-4">
              <p className="text-[11px] text-[#525252]">{value.canonical_base_url}</p>
              <p className="mt-0.5 text-base font-medium text-[#1a0dab]">{renderedTitle}</p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4d5156]">{value.meta_description}</p>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
