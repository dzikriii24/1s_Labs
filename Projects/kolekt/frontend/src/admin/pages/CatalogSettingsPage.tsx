import { useState } from 'react';
import { useCmsConfig } from '../components/useCmsConfig';
import type { CatalogSettingsConfig } from '../types';
import { AdminLoading, AdminPageHeader, CmsSaveBar, FormField, SectionCard, SelectInput, TextInput, ToggleSwitch } from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';

const DEFAULT_CATALOG: CatalogSettingsConfig = {
  default_sort: 'newest',
  products_per_page: 12,
  pagination_mode: 'pagination',
  grid_columns: 4,
  show_search: true,
  show_filters: true,
  show_sorting: true,
  show_breadcrumbs: true,
  enabled_filters: {
    entity_type: true,
    category: true,
    brand: true,
    club: true,
    season: true,
    product_type: true,
    price_range: true,
    availability: false,
  },
};

export function CatalogSettingsPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('catalog_settings', DEFAULT_CATALOG);
  const [previewOpen, setPreviewOpen] = useState(false);

  if (loading) return <AdminLoading />;

  const toggleFilter = (key: keyof CatalogSettingsConfig['enabled_filters'], checked: boolean) => {
    setValue((p) => ({
      ...p,
      enabled_filters: { ...p.enabled_filters, [key]: checked },
    }));
  };

  return (
    <div>
      <AdminPageHeader
        title="Catalog Listing Settings"
        description="Control pagination, default sorting, grid columns, and individual filter visibility on All Products, Category, Brand, Club, and Collection pages."
        actions={
          <CmsSaveBar
            hasDraft={hasDraft}
            dirty={dirty}
            saving={saving}
            publishing={publishing}
            onSaveDraft={() => saveDraft()}
            onPublish={() => publish('Updated catalog settings')}
            onDiscard={discard}
            onPreview={() => setPreviewOpen(true)}
          />
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SectionCard title="Display & Pagination">
          <div className="space-y-4">
            <FormField label="Default Sort Order">
              <SelectInput value={value.default_sort} onChange={(e) => setValue((p) => ({ ...p, default_sort: e.target.value as CatalogSettingsConfig['default_sort'] }))}>
                <option value="newest">Newest / Featured First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name_asc">Name: A – Z</option>
              </SelectInput>
            </FormField>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Products Per Page">
                <TextInput
                  type="number"
                  min={4}
                  max={48}
                  value={value.products_per_page}
                  onChange={(e) => setValue((p) => ({ ...p, products_per_page: Number(e.target.value) }))}
                />
              </FormField>
              <FormField label="Grid Columns">
                <SelectInput value={String(value.grid_columns)} onChange={(e) => setValue((p) => ({ ...p, grid_columns: Number(e.target.value) as 3 | 4 }))}>
                  <option value="4">4 Columns (Default)</option>
                  <option value="3">3 Columns</option>
                </SelectInput>
              </FormField>
            </div>
            <FormField label="Pagination Mode">
              <SelectInput value={value.pagination_mode} onChange={(e) => setValue((p) => ({ ...p, pagination_mode: e.target.value as 'pagination' | 'load_more' }))}>
                <option value="pagination">Page Numbers</option>
                <option value="load_more">Load More</option>
              </SelectInput>
            </FormField>

            <div className="space-y-3 border-t border-[#EAEAEA] pt-4">
              <ToggleSwitch label="Show Catalog Search Input" checked={value.show_search} onChange={(v) => setValue((p) => ({ ...p, show_search: v }))} />
              <ToggleSwitch label="Show Filter Bar" checked={value.show_filters} onChange={(v) => setValue((p) => ({ ...p, show_filters: v }))} />
              <ToggleSwitch label="Show Sort Selector" checked={value.show_sorting} onChange={(v) => setValue((p) => ({ ...p, show_sorting: v }))} />
              <ToggleSwitch label="Show Breadcrumbs" checked={value.show_breadcrumbs} onChange={(v) => setValue((p) => ({ ...p, show_breadcrumbs: v }))} />
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Individual Filter Controls" description="Filters only appear publicly when enabled AND relevant data exists in the database.">
          <div className="space-y-4">
            {(
              [
                ['entity_type', 'Club vs National Team Segmented Tabs'],
                ['category', 'Category Filter Pill'],
                ['club', 'Club / National Team Filter Pill'],
                ['brand', 'Brand / Manufacturer Filter Pill'],
                ['season', 'Season Filter Pill'],
                ['product_type', 'Kit / Product Type Filter Pill'],
                ['price_range', 'Price Range Filter Pill'],
                ['availability', 'Stock Availability Filter Pill'],
              ] as [keyof CatalogSettingsConfig['enabled_filters'], string][]
            ).map(([k, lbl]) => (
              <ToggleSwitch
                key={k}
                label={lbl}
                checked={Boolean(value.enabled_filters[k])}
                onChange={(v) => toggleFilter(k, v)}
              />
            ))}
          </div>
        </SectionCard>
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/products" />
    </div>
  );
}
