import { useState } from 'react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { FeaturesConfig } from '../types';
import { AdminLoading, AdminPageHeader, CmsSaveBar, SectionCard, ToggleSwitch } from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';

const DEFAULT_FEATURES: FeaturesConfig = {
  search_enabled: true,
  favorites_enabled: false,
  sharing_enabled: true,
  prices_enabled: true,
  availability_enabled: true,
  filters_enabled: true,
  sorting_enabled: true,
  specifications_enabled: true,
  related_products_enabled: true,
  clubs_directory_enabled: true,
  brands_directory_enabled: true,
  categories_directory_enabled: true,
  collections_directory_enabled: true,
  contact_page_enabled: true,
  about_page_enabled: true,
  whatsapp_button_enabled: true,
  hero_banner_enabled: true,
  promo_banner_enabled: true,
  breadcrumbs_enabled: true,
  social_links_enabled: true,
  footer_enabled: true,
  featured_products_enabled: true,
  recent_products_enabled: true,
};

const FEATURE_GROUPS: { title: string; items: { key: keyof FeaturesConfig; label: string; desc: string }[] }[] = [
  {
    title: 'Catalog & Product Behavior',
    items: [
      { key: 'prices_enabled', label: 'Product Prices', desc: 'Displays IDR prices on cards and product details.' },
      { key: 'availability_enabled', label: 'Stock Availability', desc: 'Shows stock/condition badges on product detail pages.' },
      { key: 'specifications_enabled', label: 'Product Specifications Table', desc: 'Shows SKU, attributes, and specs grid.' },
      { key: 'related_products_enabled', label: 'Related Products', desc: 'Shows related items below product details.' },
      { key: 'whatsapp_button_enabled', label: 'Direct WhatsApp Order Button', desc: 'Primary Order via WhatsApp CTA.' },
      { key: 'sharing_enabled', label: 'Share Button', desc: 'Share / Copy Link button on product pages.' },
      { key: 'favorites_enabled', label: 'Favorites / Saved Items', desc: 'Disabled in approved Phase 1 design.' },
    ],
  },
  {
    title: 'Discovery, Search & Filters',
    items: [
      { key: 'search_enabled', label: 'Global Search & Modal (⌘K)', desc: 'Hides navbar search trigger and /search route when disabled.' },
      { key: 'filters_enabled', label: 'Catalog Filters', desc: 'Hides filter toolbar across listing pages.' },
      { key: 'sorting_enabled', label: 'Catalog Sorting', desc: 'Hides sort dropdown across listing pages.' },
      { key: 'breadcrumbs_enabled', label: 'Page Breadcrumbs', desc: 'Shows hierarchy breadcrumbs on detail pages.' },
    ],
  },
  {
    title: 'Public Directories & Pages',
    items: [
      { key: 'clubs_directory_enabled', label: 'Clubs & National Teams Directory', desc: 'Controls /clubs & /clubs/:slug routes and nav links.' },
      { key: 'brands_directory_enabled', label: 'Brands Directory', desc: 'Controls /brands & /brand/:slug routes.' },
      { key: 'categories_directory_enabled', label: 'Categories Directory', desc: 'Controls /categories & /category/:slug routes.' },
      { key: 'collections_directory_enabled', label: 'Collections Directory', desc: 'Controls /collections & /collections/:slug routes.' },
      { key: 'about_page_enabled', label: 'About Page (/about)', desc: 'Shows About page and removes nav link if disabled.' },
      { key: 'contact_page_enabled', label: 'Contact & Store Page (/contact)', desc: 'Shows Contact page and removes nav link if disabled.' },
    ],
  },
  {
    title: 'Layout & Homepage Features',
    items: [
      { key: 'hero_banner_enabled', label: 'Hero Banner Carousel', desc: 'Master toggle for homepage hero banners.' },
      { key: 'featured_products_enabled', label: 'Featured Products', desc: 'Shows featured product blocks.' },
      { key: 'recent_products_enabled', label: 'Recently Added Products', desc: 'Shows latest product blocks.' },
      { key: 'promo_banner_enabled', label: 'Promotional Banners', desc: 'Shows editorial promo CTA sections.' },
      { key: 'footer_enabled', label: 'Global Footer', desc: 'Displays footer across all public pages.' },
      { key: 'social_links_enabled', label: 'Social Media Links', desc: 'Shows social links in footer and contact.' },
    ],
  },
];

export function FeaturesSettingsPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('features', DEFAULT_FEATURES);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) return <AdminLoading label="Loading feature flags..." />;

  return (
    <div>
      <AdminPageHeader
        title="Feature Toggles"
        description="Global switches that immediately control public routes, navigation links, prices, search, filters, and page elements when published."
        actions={
          <CmsSaveBar
            hasDraft={hasDraft}
            dirty={dirty}
            saving={saving}
            publishing={publishing}
            onSaveDraft={() => saveDraft()}
            onPublish={() => publish('Updated feature flags')}
            onDiscard={discard}
            onPreview={() => setPreviewOpen(true)}
          />
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {FEATURE_GROUPS.map((grp) => (
          <SectionCard key={grp.title} title={grp.title}>
            <div className="space-y-4">
              {grp.items.map((item) => (
                <ToggleSwitch
                  key={item.key}
                  label={item.label}
                  description={item.desc}
                  checked={Boolean(value[item.key])}
                  onChange={(v) => setValue((p) => ({ ...p, [item.key]: v }))}
                />
              ))}
            </div>
          </SectionCard>
        ))}
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/" />
    </div>
  );
}
