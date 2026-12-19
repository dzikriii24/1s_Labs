import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useCmsConfig } from '../components/useCmsConfig';
import { catalogApi } from '../../services/api';
import type { ProductCardConfig } from '../types';
import type { ProductSummary } from '../../types/catalog';
import { formatPrice } from '../../utils/format';
import {
  AdminLoading,
  AdminPageHeader,
  CmsSaveBar,
  ColorField,
  FormField,
  SectionCard,
  SelectInput,
  TextInput,
  ToggleSwitch,
} from '../components/AdminUI';
import { PreviewDrawer } from '../components/PreviewDrawer';

export const DEFAULT_PRODUCT_CARD: ProductCardConfig = {
  card_layout: 'default',
  image_aspect: '3/4',
  image_fit: 'cover',
  image_bg: '#F8F8F8',
  card_bg: 'transparent',
  show_border: true,
  border_radius: '12px',
  hover_effect: 'zoom',
  show_name: true,
  show_brand: true,
  show_category: false,
  show_club: true,
  show_season: true,
  show_price: true,
  show_badge: false,
  show_availability: false,
  show_favorite: false,
};

export function ProductCardSettingsPage() {
  const { value, setValue, hasDraft, dirty, loading, saving, publishing, saveDraft, publish, discard } =
    useCmsConfig('product_card_settings', DEFAULT_PRODUCT_CARD);
  const [sampleProduct, setSampleProduct] = useState<ProductSummary | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    catalogApi
      .getProducts({ limit: 1 })
      .then((res) => {
        if (res.products[0]) setSampleProduct(res.products[0]);
      })
      .catch(() => {});
  }, []);

  if (loading) return <AdminLoading />;

  const setField = <K extends keyof ProductCardConfig>(k: K, v: ProductCardConfig[K]) => {
    setValue((prev) => ({ ...prev, [k]: v }));
  };

  const aspectClass =
    value.image_aspect === '1/1'
      ? 'aspect-square'
      : value.image_aspect === '4/5'
        ? 'aspect-[4/5]'
        : value.image_aspect === '4/3'
          ? 'aspect-[4/3]'
          : 'aspect-[3/4]';

  const priceLabel = sampleProduct ? formatPrice(sampleProduct.price, sampleProduct.currency) : 'Rp 1.299.000';

  return (
    <div>
      <AdminPageHeader
        title="Product Card Settings"
        description="Configure global product card appearance and visible metadata across Homepage, Listings, Category, Brand, Club, Search, and Related Items."
        actions={
          <CmsSaveBar
            hasDraft={hasDraft}
            dirty={dirty}
            saving={saving}
            publishing={publishing}
            onSaveDraft={() => saveDraft()}
            onPublish={() => publish('Updated product card configuration')}
            onDiscard={discard}
            onPreview={() => setPreviewOpen(true)}
          />
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <SectionCard title="Layout & Image Styling">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Card Layout">
                <SelectInput value={value.card_layout} onChange={(e) => setField('card_layout', e.target.value as ProductCardConfig['card_layout'])}>
                  <option value="default">Default Editorial</option>
                  <option value="compact">Compact</option>
                  <option value="centered">Centered Text</option>
                </SelectInput>
              </FormField>
              <FormField label="Image Aspect Ratio">
                <SelectInput value={value.image_aspect} onChange={(e) => setField('image_aspect', e.target.value as ProductCardConfig['image_aspect'])}>
                  <option value="3/4">3:4 Portrait (Default)</option>
                  <option value="4/5">4:5 Editorial</option>
                  <option value="1/1">1:1 Square</option>
                  <option value="4/3">4:3 Landscape</option>
                </SelectInput>
              </FormField>
              <FormField label="Image Fit">
                <SelectInput value={value.image_fit} onChange={(e) => setField('image_fit', e.target.value as ProductCardConfig['image_fit'])}>
                  <option value="cover">Cover (Fill Frame)</option>
                  <option value="contain">Contain (No Crop)</option>
                </SelectInput>
              </FormField>
              <FormField label="Hover Effect">
                <SelectInput value={value.hover_effect} onChange={(e) => setField('hover_effect', e.target.value as ProductCardConfig['hover_effect'])}>
                  <option value="zoom">Subtle Image Zoom (Default)</option>
                  <option value="lift">Card Lift</option>
                  <option value="none">None</option>
                </SelectInput>
              </FormField>
              <ColorField label="Image Background" value={value.image_bg} onChange={(v) => setField('image_bg', v)} />
              <FormField label="Card Background">
                <TextInput value={value.card_bg} onChange={(e) => setField('card_bg', e.target.value)} placeholder="transparent or #FFFFFF" />
              </FormField>
              <FormField label="Border Radius">
                <TextInput value={value.border_radius} onChange={(e) => setField('border_radius', e.target.value)} placeholder="12px" />
              </FormField>
              <div className="flex items-end pb-1">
                <ToggleSwitch label="Show Border" checked={value.show_border} onChange={(v) => setField('show_border', v)} />
              </div>
            </div>
          </SectionCard>

          <SectionCard title="Visible Elements on Card">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <ToggleSwitch label="Product Name" checked={value.show_name} onChange={(v) => setField('show_name', v)} />
              <ToggleSwitch label="Price" checked={value.show_price} onChange={(v) => setField('show_price', v)} />
              <ToggleSwitch label="Club / Team Name" checked={value.show_club} onChange={(v) => setField('show_club', v)} />
              <ToggleSwitch label="Brand Name" checked={value.show_brand} onChange={(v) => setField('show_brand', v)} />
              <ToggleSwitch label="Season" checked={value.show_season} onChange={(v) => setField('show_season', v)} />
              <ToggleSwitch label="Category Name" checked={value.show_category} onChange={(v) => setField('show_category', v)} />
              <ToggleSwitch label="Availability Pill" checked={value.show_availability} onChange={(v) => setField('show_availability', v)} />
              <ToggleSwitch label="Product Badge" description="Disabled in current approved design." checked={value.show_badge} onChange={(v) => setField('show_badge', v)} />
              <ToggleSwitch label="Favorite Button" description="Also requires Favorites feature flag." checked={value.show_favorite} onChange={(v) => setField('show_favorite', v)} />
            </div>
          </SectionCard>
        </div>

        {/* Live Real-Product Preview */}
        <div className="lg:col-span-5">
          <SectionCard title="Live Preview" description="Using real product record from catalog database.">
            <div className="mx-auto max-w-[270px]">
              <article
                className={`group flex flex-col transition-transform ${
                  value.card_bg !== 'transparent' ? 'p-3' : ''
                } ${value.hover_effect === 'lift' ? 'hover:-translate-y-1' : ''}`}
                style={{ backgroundColor: value.card_bg, borderRadius: value.border_radius }}
              >
                <div
                  className={`relative w-full overflow-hidden ${aspectClass} ${value.show_border ? 'border border-[#EAEAEA]' : ''}`}
                  style={{ backgroundColor: value.image_bg, borderRadius: value.border_radius }}
                >
                  {sampleProduct?.primary_image && (
                    <img
                      src={sampleProduct.primary_image}
                      alt={sampleProduct.name}
                      className={`h-full w-full transition-transform duration-500 ${
                        value.image_fit === 'contain' ? 'object-contain p-2' : 'object-cover'
                      } ${value.hover_effect === 'zoom' ? 'group-hover:scale-[1.03]' : ''}`}
                    />
                  )}
                  {value.show_badge && (
                    <span className="absolute left-2.5 top-2.5 rounded-md bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#171717]">
                      {sampleProduct?.badge || 'Featured'}
                    </span>
                  )}
                  {value.show_favorite && (
                    <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#171717]">
                      <Heart className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>

                <div className={`mt-3 flex flex-col ${value.card_layout === 'centered' ? 'text-center items-center' : ''}`}>
                  <div className="flex w-full items-center justify-between gap-2 text-xs text-[#737373]">
                    <span className="truncate font-medium">
                      {(value.show_club && sampleProduct?.club?.name) ||
                        (value.show_brand && sampleProduct?.brand?.name) ||
                        (value.show_category && sampleProduct?.category?.name) ||
                        'Manchester United'}
                    </span>
                    {value.show_season && <span>{sampleProduct?.season || '2024/2025'}</span>}
                  </div>
                  {value.show_name && (
                    <p className="mt-1 line-clamp-2 text-sm font-semibold text-[#171717]">
                      {sampleProduct?.name || 'Manchester United 24/25 Home Jersey'}
                    </p>
                  )}
                  <div className="mt-1.5 flex w-full items-center justify-between gap-2">
                    {value.show_price && <span className="text-sm font-medium text-[#171717]">{priceLabel}</span>}
                    {value.show_brand && sampleProduct?.brand && (
                      <span className="text-[11px] text-[#A3A3A3]">{sampleProduct.brand.name}</span>
                    )}
                  </div>
                  {value.show_availability && (
                    <span className="mt-1.5 inline-block text-[10px] font-medium text-emerald-700">
                      {sampleProduct?.stock_status || 'Available'}
                    </span>
                  )}
                </div>
              </article>
            </div>
          </SectionCard>
        </div>
      </div>

      <PreviewDrawer open={previewOpen} onClose={() => setPreviewOpen(false)} path="/products" />
    </div>
  );
}
