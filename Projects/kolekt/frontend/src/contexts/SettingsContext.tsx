import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { catalogApi } from '../services/api';
import type { HeroBannerSlide, PublicNavItem, PublicPageMeta, SiteSettings } from '../types/catalog';
import type {
  CatalogSettingsConfig,
  CmsBannerSettings,
  CmsConfigMap,
  CmsIdentityConfig,
  CmsNavbarConfig,
  CmsThemeConfig,
  ContactConfig,
  FeaturesConfig,
  FooterConfig,
  HomepageSection,
  ProductCardConfig,
  ProductDetailConfig,
  SeoConfig,
} from '../admin/types';

export const DEFAULT_IDENTITY: CmsIdentityConfig = {
  site_name: 'KOLEKT',
  site_short_name: 'KOLEKT',
  site_description:
    'Explore football jerseys from iconic clubs and national teams, all in one minimalist digital product catalog. Powered by 1sLabs.',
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

export const DEFAULT_THEME_CONFIG: CmsThemeConfig = {
  preset: 'kolekt-default',
  primary_color: '#171717',
  secondary_color: '#525252',
  accent_color: '#18181B',
  bg_color: '#FFFFFF',
  section_bg_color: '#F8F8F8',
  card_bg_color: '#FFFFFF',
  text_primary_color: '#171717',
  text_secondary_color: '#737373',
  border_color: '#EAEAEA',
  navbar_bg_color: '#FFFFFF',
  footer_bg_color: '#F8F8F8',
  footer_text_color: '#737373',
  button_bg_color: '#171717',
  button_text_color: '#FFFFFF',
  link_color: '#171717',
  font_family: 'Inter',
  heading_font_family: 'Inter',
  body_font_size: '14px',
  heading_size_scale: 1,
  heading_weight: '700',
  body_weight: '400',
  line_height: '1.5',
  max_width: '1280px',
  section_spacing: '80px',
  card_spacing: '24px',
  card_radius: '12px',
  button_radius: '8px',
  image_radius: '12px',
  navbar_height: '64px',
  product_grid_columns: 4,
  category_grid_columns: 4,
  club_grid_columns: 7,
};

export const DEFAULT_NAVBAR_CONFIG: CmsNavbarConfig = {
  show_logo: true,
  show_site_name: false,
  sticky: true,
  show_search: true,
  search_placeholder: 'Search catalog...',
  show_favorites: false,
  show_contact_button: false,
  show_mobile_menu: true,
  alignment: 'left',
  bg_color: '',
};

export const DEFAULT_BANNER_CONFIG: CmsBannerSettings = {
  autoplay: true,
  interval_ms: 5000,
  show_arrows: true,
  show_indicators: true,
  banner_height: '540px',
  mobile_height: '300px',
};

export const DEFAULT_PRODUCT_CARD_CONFIG: ProductCardConfig = {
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

export const DEFAULT_CATALOG_CONFIG: CatalogSettingsConfig = {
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

export const DEFAULT_PRODUCT_DETAIL_CONFIG: ProductDetailConfig = {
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

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  enabled: true,
  show_logo: true,
  description:
    'A better way to showcase your products. A minimalist digital product catalog crafted for clean discovery.',
  copyright_text: 'KOLEKT. All rights reserved.',
  powered_by_text: '1sLabs',
  powered_by_url: 'https://1slabs.my.id',
  bg_color: '',
  text_color: '',
  show_contact_info: true,
  show_social_links: true,
  columns: [
    {
      id: 'explore',
      title: 'Explore',
      enabled: true,
      links: [
        { label: 'All Products', url: '/products', is_external: false },
        { label: 'Clubs & National Teams', url: '/clubs', is_external: false },
        { label: 'Collections', url: '/collections', is_external: false },
        { label: 'Brands', url: '/brands', is_external: false },
      ],
    },
    {
      id: 'categories',
      title: 'Categories',
      enabled: true,
      links: [
        { label: 'Football Jerseys', url: '/category/football-jerseys', is_external: false },
        { label: 'National Team Kits', url: '/category/national-team-kits', is_external: false },
        { label: 'Retro & Classics', url: '/category/retro-classics', is_external: false },
        { label: 'Training & Lifestyle', url: '/category/training-lifestyle', is_external: false },
        { label: 'View All Categories', url: '/categories', is_external: false },
      ],
    },
    {
      id: 'platform',
      title: 'Platform',
      enabled: true,
      links: [
        { label: 'Pricing & Paket', url: '/pricing', is_external: false },
        { label: 'Coba Demo CMS', url: '/admin/login?demo=1', is_external: false },
        { label: 'About KOLEKT', url: '/about', is_external: false },
        { label: 'Contact', url: '/contact', is_external: false },
      ],
    },
  ],
};

export const DEFAULT_CONTACT_CONFIG: ContactConfig = {
  email: 'info@1slabs.my.id',
  email_enabled: true,
  whatsapp_number: '6285156296580',
  whatsapp_enabled: true,
  whatsapp_default_message: 'Halo tim KOLEKT (1sLabs), saya ingin bertanya mengenai katalog jersey.',
  instagram_url: 'https://instagram.com/1slabs.id',
  instagram_label: '@1slabs.id',
  instagram_enabled: true,
  tiktok_url: '',
  tiktok_enabled: false,
  facebook_url: '',
  facebook_enabled: false,
  youtube_url: '',
  youtube_enabled: false,
  linkedin_url: '',
  linkedin_enabled: false,
  pinterest_url: '',
  pinterest_enabled: false,
  website_url: 'https://1slabs.my.id',
  website_label: '1slabs.my.id',
  website_enabled: true,
  description:
    'Need sizing advice, want to order a specific jersey, or planning to visit our Bandung studio? Reach the 1sLabs team directly through any channel below.',
  store_enabled: true,
  store_name: 'KOLEKT Studio — 1sLabs',
  store_address: 'Bandung, Jawa Barat, Indonesia',
  store_hours: 'Mon – Sat, 10:00 – 20:00 WIB',
  store_appointment_note:
    'Coordinate via WhatsApp before visiting so our team can prepare the jerseys you want to inspect.',
  store_map_query: 'Bandung, West Java, Indonesia',
  quick_topics: [
    { label: 'Check Jersey Stock', message: 'Halo tim KOLEKT (1sLabs), saya ingin menanyakan ketersediaan stok jersey.' },
    { label: 'Sizing & Fit Help', message: 'Halo tim KOLEKT (1sLabs), saya ingin konsultasi ukuran (size chart) jersey sebelum memesan.' },
    { label: 'Visit Offline Store', message: 'Halo tim KOLEKT (1sLabs), saya ingin membuat janji kunjungan ke offline store di Bandung.' },
    { label: 'Brand Partnership', message: 'Halo tim 1sLabs, saya tertarik untuk kolaborasi atau menampilkan katalog produk di KOLEKT.' },
  ],
};

export const DEFAULT_SEO_CONFIG: SeoConfig = {
  default_title: 'KOLEKT — Your Club. Your Colors.',
  title_template: '%s — KOLEKT',
  meta_description:
    'Explore football jerseys from iconic clubs and national teams in a minimalist digital product catalog. Powered by 1sLabs.',
  og_title: 'KOLEKT — Your Club. Your Colors.',
  og_description:
    'Explore football jerseys from iconic clubs and national teams, all in one collection. Powered by 1sLabs.',
  og_image: 'https://kolekt.1slabs.my.id/images/hero-editorial.jpg',
  canonical_base_url: 'https://kolekt.1slabs.my.id',
  robots: 'index, follow',
  sitemap_enabled: true,
  product_json_ld_enabled: true,
};

export const DEFAULT_FEATURES_CONFIG: FeaturesConfig = {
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

export interface CmsContextValue {
  settings: SiteSettings;
  identity: CmsIdentityConfig;
  theme: CmsThemeConfig;
  navbar: CmsNavbarConfig;
  bannerSettings: CmsBannerSettings;
  homepageSections: HomepageSection[] | null;
  productCards: ProductCardConfig;
  catalogSettings: CatalogSettingsConfig;
  productDetailSettings: ProductDetailConfig;
  footer: FooterConfig;
  contact: ContactConfig;
  seo: SeoConfig;
  features: FeaturesConfig;
  navbarItems: PublicNavItem[] | null;
  studioBanners?: HeroBannerSlide[] | null;
  pages: Record<string, PublicPageMeta>;
  previewMode: boolean;
  loaded: boolean;
}

const DEFAULT_SETTINGS: SiteSettings = {
  platform_name: 'KOLEKT',
  platform_tagline: 'A better way to showcase your products.',
  platform_developer: '1sLabs',
  hero_eyebrow: 'Football Jersey Archive',
  hero_headline: 'Your Club. Your Colors.',
  hero_description: 'Explore football jerseys from iconic clubs and national teams, all in one collection.',
  hero_cta_label: 'Explore Jerseys',
  hero_cta_url: '/products',
  hero_image_url: '/images/banner-studio-rack.jpg',
};

const CmsContext = createContext<CmsContextValue>({
  settings: DEFAULT_SETTINGS,
  identity: DEFAULT_IDENTITY,
  theme: DEFAULT_THEME_CONFIG,
  navbar: DEFAULT_NAVBAR_CONFIG,
  bannerSettings: DEFAULT_BANNER_CONFIG,
  homepageSections: null,
  productCards: DEFAULT_PRODUCT_CARD_CONFIG,
  catalogSettings: DEFAULT_CATALOG_CONFIG,
  productDetailSettings: DEFAULT_PRODUCT_DETAIL_CONFIG,
  footer: DEFAULT_FOOTER_CONFIG,
  contact: DEFAULT_CONTACT_CONFIG,
  seo: DEFAULT_SEO_CONFIG,
  features: DEFAULT_FEATURES_CONFIG,
  navbarItems: null,
  pages: {},
  previewMode: false,
  loaded: false,
});

function applyThemeTokens(theme: CmsThemeConfig, identity: CmsIdentityConfig) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--kolekt-primary', theme.primary_color);
  root.style.setProperty('--kolekt-secondary', theme.secondary_color);
  root.style.setProperty('--kolekt-accent', theme.accent_color);
  root.style.setProperty('--kolekt-bg', theme.bg_color);
  root.style.setProperty('--kolekt-section-bg', theme.section_bg_color);
  root.style.setProperty('--kolekt-card-bg', theme.card_bg_color);
  root.style.setProperty('--kolekt-text', theme.text_primary_color);
  root.style.setProperty('--kolekt-text-muted', theme.text_secondary_color);
  root.style.setProperty('--kolekt-border', theme.border_color);
  root.style.setProperty('--kolekt-navbar-bg', theme.navbar_bg_color);
  root.style.setProperty('--kolekt-footer-bg', theme.footer_bg_color);
  root.style.setProperty('--kolekt-footer-text', theme.footer_text_color);
  root.style.setProperty('--kolekt-btn-bg', theme.button_bg_color);
  root.style.setProperty('--kolekt-btn-text', theme.button_text_color);
  root.style.setProperty('--kolekt-link', theme.link_color);
  root.style.setProperty('--kolekt-font-sans', `"${theme.font_family}", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`);
  root.style.setProperty('--kolekt-font-heading', `"${theme.heading_font_family}", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`);
  root.style.setProperty('--kolekt-max-width', theme.max_width);
  root.style.setProperty('--kolekt-card-radius', theme.card_radius);
  root.style.setProperty('--kolekt-button-radius', theme.button_radius);
  root.style.setProperty('--kolekt-image-radius', theme.image_radius);
  root.style.setProperty('--kolekt-navbar-height', theme.navbar_height);

  document.body.style.backgroundColor = theme.bg_color;
  document.body.style.color = theme.text_primary_color;
  document.body.style.fontFamily = `var(--kolekt-font-sans)`;

  if (identity.favicon_url) {
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) icon.setAttribute('href', identity.favicon_url);
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CmsContextValue>({
    settings: DEFAULT_SETTINGS,
    identity: DEFAULT_IDENTITY,
    theme: DEFAULT_THEME_CONFIG,
    navbar: DEFAULT_NAVBAR_CONFIG,
    bannerSettings: DEFAULT_BANNER_CONFIG,
    homepageSections: null,
    productCards: DEFAULT_PRODUCT_CARD_CONFIG,
    catalogSettings: DEFAULT_CATALOG_CONFIG,
    productDetailSettings: DEFAULT_PRODUCT_DETAIL_CONFIG,
    footer: DEFAULT_FOOTER_CONFIG,
    contact: DEFAULT_CONTACT_CONFIG,
    seo: DEFAULT_SEO_CONFIG,
    features: DEFAULT_FEATURES_CONFIG,
    navbarItems: null,
    pages: {},
    previewMode: false,
    loaded: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    catalogApi
      .getBootstrap(controller.signal)
      .then((res) => {
        const cms = (res.cms || {}) as Partial<CmsConfigMap>;
        const nextIdentity = { ...DEFAULT_IDENTITY, ...(cms.identity || {}) };
        const nextTheme = { ...DEFAULT_THEME_CONFIG, ...(cms.theme || {}) };

        applyThemeTokens(nextTheme, nextIdentity);

        setState({
          settings: { ...DEFAULT_SETTINGS, ...(res.settings || {}) },
          identity: nextIdentity,
          theme: nextTheme,
          navbar: { ...DEFAULT_NAVBAR_CONFIG, ...(cms.navbar || {}) },
          bannerSettings: { ...DEFAULT_BANNER_CONFIG, ...(cms.banner_settings || {}) },
          homepageSections: Array.isArray(cms.homepage_sections) ? cms.homepage_sections : null,
          productCards: { ...DEFAULT_PRODUCT_CARD_CONFIG, ...(cms.product_card_settings || {}) },
          catalogSettings: {
            ...DEFAULT_CATALOG_CONFIG,
            ...(cms.catalog_settings || {}),
            enabled_filters: {
              ...DEFAULT_CATALOG_CONFIG.enabled_filters,
              ...(cms.catalog_settings?.enabled_filters || {}),
            },
          },
          productDetailSettings: { ...DEFAULT_PRODUCT_DETAIL_CONFIG, ...(cms.product_detail_settings || {}) },
          footer: { ...DEFAULT_FOOTER_CONFIG, ...(cms.footer || {}) },
          contact: { ...DEFAULT_CONTACT_CONFIG, ...(cms.contact_settings || {}) },
          seo: { ...DEFAULT_SEO_CONFIG, ...(cms.seo || {}) },
          features: { ...DEFAULT_FEATURES_CONFIG, ...(cms.features || {}) },
          navbarItems: Array.isArray(res.navbar_items) ? res.navbar_items : null,
          pages: res.pages || {},
          previewMode: Boolean(res.preview_mode),
          loaded: true,
        });
        if (typeof window !== 'undefined' && window.parent !== window) {
          window.parent.postMessage({ type: 'KOLEKT_STUDIO_READY' }, window.location.origin);
        }
      })
      .catch(() => {
        // Fallback silently
      });

    return () => controller.abort();
  }, []);

  // Listen for live Studio draft sync when rendered inside the Admin Visual Studio mobile/tablet iframe
  useEffect(() => {
    if (typeof window === 'undefined' || window.parent === window) return;

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (!e.data || e.data.type !== 'KOLEKT_STUDIO_SYNC' || !e.data.payload) return;
      const p = e.data.payload as Partial<CmsContextValue>;
      setState((prev) => ({
        ...prev,
        ...p,
        previewMode: false,
        loaded: true,
      }));
    };

    window.addEventListener('message', onMessage);
    window.parent.postMessage({ type: 'KOLEKT_STUDIO_READY' }, window.location.origin);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  return <CmsContext.Provider value={state}>{children}</CmsContext.Provider>;
}

/**
 * Allows the Admin Visual Studio Playground to override CMS configuration
 * reactively in memory so public components render live edits instantaneously.
 */
export function CmsOverrideProvider({
  override,
  children,
}: {
  override: Partial<CmsContextValue>;
  children: ReactNode;
}) {
  const parent = useContext(CmsContext);
  const merged: CmsContextValue = {
    ...parent,
    ...override,
    loaded: true,
  };
  return <CmsContext.Provider value={merged}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  return useContext(CmsContext);
}

export function useSiteSettings(): SiteSettings {
  return useContext(CmsContext).settings;
}
