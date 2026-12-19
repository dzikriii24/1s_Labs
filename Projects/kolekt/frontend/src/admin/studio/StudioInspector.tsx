import { Trash2 } from 'lucide-react';
import type {
  AdminBannerRecord,
  AdminNavItem,
  AdminPageRecord,
  CmsBannerSettings,
  CmsNavbarConfig,
  HomepageSection,
  MediaAsset,
  ProductDetailConfig,
} from '../types';
import {
  btnDanger,
  btnPrimary,
  ColorField,
  FormField,
  SelectInput,
  StatusBadge,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../components/AdminUI';
import { ImageUrlField } from '../components/MediaPickerModal';
import { RichTextEditor } from '../components/RichTextEditor';
import type { StudioTarget } from './StudioCanvas';

interface StudioInspectorProps {
  target: StudioTarget | null;
  // Navbar
  navbarConfig: CmsNavbarConfig;
  onChangeNavbarConfig: (next: CmsNavbarConfig) => void;
  navItems: AdminNavItem[];
  onSaveNavItem: (item: AdminNavItem) => void;
  onDeleteNavItem: (id: number) => void;
  // Banners
  banners: AdminBannerRecord[];
  bannerSettings: CmsBannerSettings;
  onChangeBannerSettings: (next: CmsBannerSettings) => void;
  onSaveBanner: (banner: AdminBannerRecord) => void;
  onDeleteBanner: (id: number) => void;
  // Sections
  sections: HomepageSection[];
  onChangeSection: (sec: HomepageSection) => void;
  onDeleteSection: (id: string) => void;
  // Pages
  pages: AdminPageRecord[];
  onSavePage: (page: AdminPageRecord) => void;
  onDeletePage: (id: number) => void;
  // Product detail settings
  pdConfig: ProductDetailConfig;
  onChangePdConfig: (next: ProductDetailConfig) => void;
  // Media asset
  mediaAssets: MediaAsset[];
  mediaUsages: { resource: string; count: number }[];
  onSaveMedia: (asset: MediaAsset) => void;
  onDeleteMedia: (asset: MediaAsset) => void;
}

const DESTINATION_PRESETS = [
  { label: 'Homepage (/)', url: '/' },
  { label: 'All Products (/products)', url: '/products' },
  { label: 'Categories (/categories)', url: '/categories' },
  { label: 'Collections (/collections)', url: '/collections' },
  { label: 'Clubs (/clubs)', url: '/clubs' },
  { label: 'Brands (/brands)', url: '/brands' },
  { label: 'About (/about)', url: '/about' },
  { label: 'Contact (/contact)', url: '/contact' },
];

export function StudioInspector(props: StudioInspectorProps) {
  const { target } = props;

  if (!target) {
    return (
      <div className="p-5 text-xs text-[#737373]">
        <p className="font-semibold text-[#171717]">Visual Inspector</p>
        <p className="mt-1.5 leading-relaxed">
          Click any section, banner, navbar item, or page block directly on the live playground canvas to inspect and edit its content visually.
        </p>
      </div>
    );
  }

  // 1. NAVBAR INSPECTOR
  if (target.kind === 'navbar') {
    const activeItem = target.itemId ? props.navItems.find((i) => i.id === target.itemId) : null;
    const topItems = props.navItems.filter((i) => !i.parent_id);

    return (
      <div className="space-y-5 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Navbar Studio</p>
          <h3 className="mt-0.5 text-sm font-semibold text-[#171717]">
            {activeItem ? `Menu Item: ${activeItem.label}` : 'Navbar Configuration'}
          </h3>
        </div>

        {activeItem && (
          <div className="space-y-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <FormField label="Label">
              <TextInput
                value={activeItem.label}
                onChange={(e) => props.onSaveNavItem({ ...activeItem, label: e.target.value })}
              />
            </FormField>
            <FormField label="Preset Destination">
              <SelectInput
                value=""
                onChange={(e) => {
                  if (e.target.value) props.onSaveNavItem({ ...activeItem, url: e.target.value });
                }}
              >
                <option value="">Pick preset route...</option>
                {DESTINATION_PRESETS.map((p) => (
                  <option key={p.url} value={p.url}>{p.label}</option>
                ))}
              </SelectInput>
            </FormField>
            <FormField label="Destination URL">
              <TextInput
                value={activeItem.url}
                onChange={(e) => props.onSaveNavItem({ ...activeItem, url: e.target.value })}
              />
            </FormField>
            <FormField label="Dropdown Type">
              <SelectInput
                value={activeItem.dropdown_type}
                onChange={(e) =>
                  props.onSaveNavItem({ ...activeItem, dropdown_type: e.target.value as AdminNavItem['dropdown_type'] })
                }
              >
                <option value="none">Direct Link</option>
                <option value="custom">Custom Nested Links</option>
                <option value="catalog_master">Master Catalog Mega-Menu</option>
                <option value="categories">Categories</option>
                <option value="collections">Collections</option>
                <option value="clubs">Clubs &amp; Teams</option>
                <option value="brands">Brands</option>
              </SelectInput>
            </FormField>
            <FormField label="Parent Menu">
              <SelectInput
                value={activeItem.parent_id ? String(activeItem.parent_id) : ''}
                onChange={(e) =>
                  props.onSaveNavItem({ ...activeItem, parent_id: e.target.value ? Number(e.target.value) : null })
                }
              >
                <option value="">Top-level link</option>
                {topItems
                  .filter((t) => t.id !== activeItem.id)
                  .map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
              </SelectInput>
            </FormField>
            <div className="space-y-2 pt-1">
              <ToggleSwitch
                label="Visible"
                checked={activeItem.is_active}
                onChange={(v) => props.onSaveNavItem({ ...activeItem, is_active: v })}
              />
              <ToggleSwitch
                label="External / Open in New Tab"
                checked={activeItem.open_new_tab}
                onChange={(v) => props.onSaveNavItem({ ...activeItem, open_new_tab: v, is_external: v })}
              />
            </div>
            <button
              type="button"
              onClick={() => props.onDeleteNavItem(activeItem.id)}
              className={`${btnDanger} w-full justify-center`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Menu Item
            </button>
          </div>
        )}

        <div className="space-y-3 border-t border-[#EAEAEA] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Global Navbar</p>
          <ToggleSwitch label="Show Logo" checked={props.navbarConfig.show_logo} onChange={(v) => props.onChangeNavbarConfig({ ...props.navbarConfig, show_logo: v })} />
          <ToggleSwitch label="Show Site Name Text" checked={props.navbarConfig.show_site_name} onChange={(v) => props.onChangeNavbarConfig({ ...props.navbarConfig, show_site_name: v })} />
          <ToggleSwitch label="Sticky Header" checked={props.navbarConfig.sticky} onChange={(v) => props.onChangeNavbarConfig({ ...props.navbarConfig, sticky: v })} />
          <ToggleSwitch label="Show Search" checked={props.navbarConfig.show_search} onChange={(v) => props.onChangeNavbarConfig({ ...props.navbarConfig, show_search: v })} />
          <ToggleSwitch label="Contact Button" checked={props.navbarConfig.show_contact_button} onChange={(v) => props.onChangeNavbarConfig({ ...props.navbarConfig, show_contact_button: v })} />
          <FormField label="Search Placeholder">
            <TextInput
              value={props.navbarConfig.search_placeholder}
              onChange={(e) => props.onChangeNavbarConfig({ ...props.navbarConfig, search_placeholder: e.target.value })}
            />
          </FormField>
          <ColorField
            label="Navbar Background Override"
            value={props.navbarConfig.bg_color || '#FFFFFF'}
            onChange={(v) => props.onChangeNavbarConfig({ ...props.navbarConfig, bg_color: v })}
          />
        </div>
      </div>
    );
  }

  // 2. HERO BANNER INSPECTOR
  if (target.kind === 'banner') {
    const slide = props.banners.find((b) => b.id === target.bannerId) || props.banners[0];
    return (
      <div className="space-y-5 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Hero Banner Studio</p>
          <h3 className="mt-0.5 text-sm font-semibold text-[#171717]">{slide ? slide.headline : 'Carousel Settings'}</h3>
        </div>

        {slide && (
          <div className="space-y-3 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3.5">
            <ToggleSwitch label="Banner Slide Active" checked={slide.is_active} onChange={(v) => props.onSaveBanner({ ...slide, is_active: v })} />
            <FormField label="Eyebrow">
              <TextInput value={slide.eyebrow || ''} onChange={(e) => props.onSaveBanner({ ...slide, eyebrow: e.target.value })} />
            </FormField>
            <FormField label="Headline">
              <TextInput value={slide.headline} onChange={(e) => props.onSaveBanner({ ...slide, headline: e.target.value })} />
            </FormField>
            <FormField label="Description">
              <TextArea rows={2} value={slide.description || ''} onChange={(e) => props.onSaveBanner({ ...slide, description: e.target.value })} />
            </FormField>
            <ImageUrlField label="Desktop Image" value={slide.image_url} onChange={(u) => props.onSaveBanner({ ...slide, image_url: u })} />
            <ImageUrlField label="Mobile Image (optional)" value={slide.mobile_image_url || ''} onChange={(u) => props.onSaveBanner({ ...slide, mobile_image_url: u })} />
            <FormField label="Destination URL">
              <TextInput value={slide.link_url || ''} onChange={(e) => props.onSaveBanner({ ...slide, link_url: e.target.value })} />
            </FormField>
            <FormField label="CTA Button (blank = clean text-only)">
              <TextInput value={slide.cta_label || ''} onChange={(e) => props.onSaveBanner({ ...slide, cta_label: e.target.value })} />
            </FormField>
            <div className="grid grid-cols-2 gap-2">
              <FormField label="Text Align">
                <SelectInput value={slide.text_align} onChange={(e) => props.onSaveBanner({ ...slide, text_align: e.target.value as 'left' | 'center' | 'right' })}>
                  <option value="left">Left</option>
                  <option value="center">Center</option>
                  <option value="right">Right</option>
                </SelectInput>
              </FormField>
              <FormField label="Scrim %">
                <TextInput type="number" min={0} max={100} value={slide.overlay_opacity} onChange={(e) => props.onSaveBanner({ ...slide, overlay_opacity: Number(e.target.value) })} />
              </FormField>
            </div>
            <FormField label="Focal Position">
              <TextInput value={slide.image_position} onChange={(e) => props.onSaveBanner({ ...slide, image_position: e.target.value })} />
            </FormField>
            <button type="button" onClick={() => props.onDeleteBanner(slide.id)} className={`${btnDanger} w-full justify-center`}>
              <Trash2 className="h-3.5 w-3.5" />
              Delete Slide
            </button>
          </div>
        )}

        <div className="space-y-3 border-t border-[#EAEAEA] pt-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Carousel Controls</p>
          <ToggleSwitch label="Autoplay" checked={props.bannerSettings.autoplay} onChange={(v) => props.onChangeBannerSettings({ ...props.bannerSettings, autoplay: v })} />
          <ToggleSwitch label="Show Arrows" checked={props.bannerSettings.show_arrows} onChange={(v) => props.onChangeBannerSettings({ ...props.bannerSettings, show_arrows: v })} />
          <ToggleSwitch label="Show Dots" checked={props.bannerSettings.show_indicators} onChange={(v) => props.onChangeBannerSettings({ ...props.bannerSettings, show_indicators: v })} />
          <FormField label="Autoplay Interval (ms)">
            <TextInput type="number" min={1500} step={500} value={props.bannerSettings.interval_ms} onChange={(e) => props.onChangeBannerSettings({ ...props.bannerSettings, interval_ms: Number(e.target.value) })} />
          </FormField>
        </div>
      </div>
    );
  }

  // 3. HOMEPAGE SECTION INSPECTOR
  if (target.kind === 'section') {
    const sec = props.sections.find((s) => s.id === target.sectionId);
    if (!sec) return null;
    const upd = <K extends keyof HomepageSection>(k: K, v: HomepageSection[K]) => props.onChangeSection({ ...sec, [k]: v });

    return (
      <div className="space-y-4 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Section Block</p>
          <div className="mt-1 flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[#171717]">{sec.name}</h3>
            <StatusBadge tone="neutral">{sec.type.replace(/_/g, ' ')}</StatusBadge>
          </div>
        </div>

        <ToggleSwitch label="Section Enabled" checked={sec.enabled} onChange={(v) => upd('enabled', v)} />

        <FormField label="Internal Name">
          <TextInput value={sec.name} onChange={(e) => upd('name', e.target.value)} />
        </FormField>
        <FormField label="Heading Title">
          <TextInput value={sec.title} onChange={(e) => upd('title', e.target.value)} />
        </FormField>
        <FormField label="Subtitle">
          <TextInput value={sec.subtitle} onChange={(e) => upd('subtitle', e.target.value)} />
        </FormField>
        <FormField label="Body Description (optional)">
          <TextArea rows={2} value={sec.description} onChange={(e) => upd('description', e.target.value)} />
        </FormField>

        <div className="grid grid-cols-2 gap-2.5">
          <FormField label="Content Source">
            <SelectInput value={sec.source || 'featured'} onChange={(e) => upd('source', e.target.value)}>
              <option value="featured">Featured Items</option>
              <option value="recent">Latest Additions</option>
              <option value="all">All Published Products</option>
              <option value="random">Random Showcase</option>
              <option value="by_category">Filter by Category Slug</option>
              <option value="by_brand">Filter by Brand Slug</option>
              <option value="by_collection">Filter by Collection Slug</option>
              <option value="categories">Categories Directory</option>
              <option value="brands">Brands Directory</option>
              <option value="collections">Collections Directory</option>
              <option value="clubs">Clubs Archive</option>
              <option value="national_teams">National Teams Archive</option>
              <option value="banners">Hero Banners</option>
            </SelectInput>
          </FormField>
          <FormField label="Layout Style">
            <SelectInput value={sec.layout || 'grid-4'} onChange={(e) => upd('layout', e.target.value)}>
              <option value="grid-3">3-Column Grid</option>
              <option value="grid-4">4-Column Grid</option>
              <option value="grid-5">5-Column Grid</option>
              <option value="grid-7">7-Column Compact</option>
              <option value="grid-9">9-Column Compact</option>
              <option value="cards">Collection Cards</option>
              <option value="logo_grid">Logo Grid</option>
              <option value="carousel">Carousel</option>
            </SelectInput>
          </FormField>
          <FormField label="CTA Label">
            <TextInput value={sec.cta_label} onChange={(e) => upd('cta_label', e.target.value)} />
          </FormField>
          <FormField label="CTA URL">
            <TextInput value={sec.cta_url} onChange={(e) => upd('cta_url', e.target.value)} />
          </FormField>
          <FormField label="Max Items">
            <TextInput type="number" min={1} max={24} value={sec.item_limit} onChange={(e) => upd('item_limit', Number(e.target.value))} />
          </FormField>
          <FormField label="Background">
            <SelectInput value={sec.bg_style} onChange={(e) => upd('bg_style', e.target.value as HomepageSection['bg_style'])}>
              <option value="default">Default</option>
              <option value="subtle">Neutral Gray</option>
              <option value="dark">High-Contrast Dark</option>
            </SelectInput>
          </FormField>
        </div>

        {(sec.source === 'by_category' || sec.source === 'by_brand' || sec.source === 'by_collection') && (
          <FormField label="Filter Slug (e.g. perfumes, nike, summer-drop)">
            <TextInput
              value={String(sec.settings?.filter_slug || '')}
              onChange={(e) => upd('settings', { ...(sec.settings || {}), filter_slug: e.target.value })}
            />
          </FormField>
        )}
        {(sec.type === 'collection_grid' || sec.source === 'collections') && (
          <FormField label="Filter Collection Type (optional)" hint="e.g. curated, football_club, national_team (leave blank for curated)">
            <TextInput
              value={String(sec.settings?.collection_type || '')}
              onChange={(e) => upd('settings', { ...(sec.settings || {}), collection_type: e.target.value })}
            />
          </FormField>
        )}

        {(sec.type === 'image_banner' || sec.type === 'image_and_text') && (
          <ImageUrlField
            label="Section Image"
            value={String(sec.settings?.image_url || '')}
            onChange={(url) => upd('settings', { ...(sec.settings || {}), image_url: url })}
          />
        )}

        <div className="space-y-2.5 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3">
          <ToggleSwitch label="Show Heading" checked={sec.show_heading} onChange={(v) => upd('show_heading', v)} />
          <ToggleSwitch label="Show View All CTA" checked={sec.show_cta} onChange={(v) => upd('show_cta', v)} />
          <ToggleSwitch label="Visible on Desktop" checked={sec.desktop_visible} onChange={(v) => upd('desktop_visible', v)} />
          <ToggleSwitch label="Visible on Mobile" checked={sec.mobile_visible} onChange={(v) => upd('mobile_visible', v)} />
        </div>

        <button type="button" onClick={() => props.onDeleteSection(sec.id)} className={`${btnDanger} w-full justify-center`}>
          <Trash2 className="h-3.5 w-3.5" />
          Remove Section
        </button>
      </div>
    );
  }

  // 4. PRODUCT DETAIL PAGE INSPECTOR
  if (target.kind === 'product_detail') {
    return (
      <div className="space-y-4 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Template Settings</p>
          <h3 className="mt-0.5 text-sm font-semibold text-[#171717]">Product Detail Elements</h3>
        </div>
        <div className="space-y-3">
          {(
            [
              ['show_breadcrumbs', 'Breadcrumbs'],
              ['show_price', 'Product Price'],
              ['show_description', 'Product Description'],
              ['show_specifications', 'Specifications Grid'],
              ['show_availability', 'Availability & Authenticity'],
              ['show_brand', 'Brand Link'],
              ['show_club', 'Collection / Club Link'],
              ['show_size_chart', 'Size / Guide Card'],
              ['show_related_products', 'Related Products'],
              ['show_whatsapp_button', 'WhatsApp Order Button'],
              ['show_share_button', 'Share Button'],
              ['show_external_cta', 'Official Reference Link'],
              ['show_image_attribution', 'Image Attribution Bar'],
            ] as [keyof ProductDetailConfig, string][]
          ).map(([k, lbl]) => (
            <ToggleSwitch
              key={k}
              label={lbl}
              checked={Boolean(props.pdConfig[k])}
              onChange={(v) => props.onChangePdConfig({ ...props.pdConfig, [k]: v })}
            />
          ))}
        </div>
        <FormField label="WhatsApp CTA Label">
          <TextInput
            value={props.pdConfig.whatsapp_cta_label}
            onChange={(e) => props.onChangePdConfig({ ...props.pdConfig, whatsapp_cta_label: e.target.value })}
          />
        </FormField>
      </div>
    );
  }

  // 5. PAGE INSPECTOR (About, Contact, Custom Pages, etc.)
  if (target.kind === 'page') {
    const page = props.pages.find((p) => p.slug === target.pageSlug);
    if (!page) return null;

    return (
      <div className="space-y-4 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">
            {page.is_system ? 'System Page' : 'Custom Page'}
          </p>
          <h3 className="mt-0.5 text-sm font-semibold text-[#171717]">{page.title}</h3>
        </div>

        <FormField label="Page Title / Headline">
          <TextInput value={page.title} onChange={(e) => props.onSavePage({ ...page, title: e.target.value })} />
        </FormField>
        {!page.is_system && (
          <FormField label="URL Slug (/page/:slug)">
            <TextInput value={page.slug} onChange={(e) => props.onSavePage({ ...page, slug: e.target.value })} />
          </FormField>
        )}
        <FormField label="Subtitle / Description">
          <TextArea rows={3} value={page.description || ''} onChange={(e) => props.onSavePage({ ...page, description: e.target.value })} />
        </FormField>
        <ImageUrlField
          label="Cover Image"
          value={page.cover_image_url || ''}
          onChange={(u) => props.onSavePage({ ...page, cover_image_url: u })}
        />

        {page.slug === 'about' && (
          <div className="space-y-2.5 rounded-xl border border-[#EAEAEA] bg-[#FAFAFA] p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">About Sections</p>
            {[
              ['show_stats', 'Live Stats Strip'],
              ['show_principles', 'Principles Cards'],
              ['show_architecture', 'Universal Architecture'],
              ['show_callout', 'Bottom 1sLabs CTA'],
            ].map(([k, lbl]) => (
              <ToggleSwitch
                key={k}
                label={lbl}
                checked={(page.layout_settings?.[k] as boolean) !== false}
                onChange={(v) =>
                  props.onSavePage({
                    ...page,
                    layout_settings: { ...(page.layout_settings || {}), [k]: v },
                  })
                }
              />
            ))}
          </div>
        )}

        <FormField label="Body Content (Rich Text)">
          <RichTextEditor
            value={page.content_html || ''}
            onChange={(html) => props.onSavePage({ ...page, content_html: html })}
          />
        </FormField>

        <div className="grid grid-cols-2 gap-2.5">
          <FormField label="Status">
            <SelectInput value={page.status} onChange={(e) => props.onSavePage({ ...page, status: e.target.value as 'published' | 'draft' })}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </SelectInput>
          </FormField>
          <div className="flex items-end pb-1">
            <ToggleSwitch label="Active" checked={page.is_active} onChange={(v) => props.onSavePage({ ...page, is_active: v })} />
          </div>
        </div>

        <FormField label="SEO Title">
          <TextInput value={page.seo_title || ''} onChange={(e) => props.onSavePage({ ...page, seo_title: e.target.value })} />
        </FormField>
        <FormField label="SEO Description">
          <TextArea rows={2} value={page.seo_description || ''} onChange={(e) => props.onSavePage({ ...page, seo_description: e.target.value })} />
        </FormField>

        {!page.is_system && (
          <button type="button" onClick={() => props.onDeletePage(page.id)} className={`${btnDanger} w-full justify-center`}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete Custom Page
          </button>
        )}
      </div>
    );
  }

  // 6. MEDIA ASSET INSPECTOR
  if (target.kind === 'media' && target.assetId) {
    const asset = props.mediaAssets.find((a) => a.id === target.assetId);
    if (!asset) return null;
    return (
      <div className="space-y-4 p-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737373]">Media Asset</p>
          <h3 className="mt-0.5 truncate text-sm font-semibold text-[#171717]">{asset.file_name}</h3>
        </div>
        <div className="aspect-square overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F8F8F8] p-2">
          <img src={asset.url} alt={asset.alt_text || asset.file_name} className="h-full w-full object-contain" />
        </div>
        <FormField label="File Name">
          <TextInput value={asset.file_name} onChange={(e) => props.onSaveMedia({ ...asset, file_name: e.target.value })} />
        </FormField>
        <FormField label="Alt Text">
          <TextInput value={asset.alt_text || ''} onChange={(e) => props.onSaveMedia({ ...asset, alt_text: e.target.value })} />
        </FormField>
        <FormField label="Attribution">
          <TextInput value={asset.attribution || ''} onChange={(e) => props.onSaveMedia({ ...asset, attribution: e.target.value })} />
        </FormField>
        <div className="rounded-lg border border-[#EAEAEA] bg-[#FAFAFA] p-2.5 text-[11px]">
          <p className="font-semibold text-[#171717]">Used In:</p>
          {props.mediaUsages.length === 0 ? (
            <p className="mt-1 text-[#737373]">Not referenced</p>
          ) : (
            props.mediaUsages.map((u, i) => (
              <p key={i} className="mt-0.5 text-[#525252]">{u.resource}: {u.count}</p>
            ))
          )}
        </div>
        <button type="button" onClick={() => props.onDeleteMedia(asset)} className={`${btnDanger} w-full justify-center`}>
          <Trash2 className="h-3.5 w-3.5" />
          Delete Asset
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 text-xs text-[#737373]">
      <p className="font-semibold text-[#171717]">Footer</p>
      <p className="mt-1 leading-relaxed">
        Edit footer columns, description, colors, and copyright directly in Website Management → Footer.
      </p>
      <a href="/admin/footer" className={`${btnPrimary} mt-3 w-full`}>Open Footer Editor</a>
    </div>
  );
}
