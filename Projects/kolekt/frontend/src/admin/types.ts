export type AdminRole = 'super_admin' | 'administrator' | 'content_editor' | 'catalog_manager';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  is_demo?: boolean;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string | null;
  permissions: string[];
}

export interface CmsIdentityConfig {
  site_name: string;
  site_short_name: string;
  site_description: string;
  site_tagline: string;
  logo_main: string;
  logo_dark: string;
  logo_light: string;
  logo_mobile: string;
  favicon_url: string;
  og_image_url: string;
  copyright_text: string;
  powered_by_text: string;
  powered_by_url: string;
}

export interface CmsThemeConfig {
  preset: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  bg_color: string;
  section_bg_color: string;
  card_bg_color: string;
  text_primary_color: string;
  text_secondary_color: string;
  border_color: string;
  navbar_bg_color: string;
  footer_bg_color: string;
  footer_text_color: string;
  button_bg_color: string;
  button_text_color: string;
  link_color: string;
  font_family: string;
  heading_font_family: string;
  body_font_size: string;
  heading_size_scale: number;
  heading_weight: string;
  body_weight: string;
  line_height: string;
  max_width: string;
  section_spacing: string;
  card_spacing: string;
  card_radius: string;
  button_radius: string;
  image_radius: string;
  navbar_height: string;
  product_grid_columns: number;
  category_grid_columns: number;
  club_grid_columns: number;
}

export interface CmsNavbarConfig {
  show_logo: boolean;
  show_site_name: boolean;
  sticky: boolean;
  show_search: boolean;
  search_placeholder: string;
  show_favorites: boolean;
  show_contact_button: boolean;
  show_mobile_menu: boolean;
  alignment: 'left' | 'center' | 'right';
  bg_color: string;
}

export interface CmsBannerSettings {
  autoplay: boolean;
  interval_ms: number;
  show_arrows: boolean;
  show_indicators: boolean;
  banner_height: string;
  mobile_height: string;
}

export type HomepageSectionType =
  | 'hero_banner'
  | 'image_banner'
  | 'featured_products'
  | 'product_grid'
  | 'latest_products'
  | 'category_grid'
  | 'brand_grid'
  | 'club_grid'
  | 'collection_grid'
  | 'text_content'
  | 'image_and_text'
  | 'promo_cta'
  | 'faq'
  | 'custom_links';

export interface HomepageSection {
  id: string;
  type: HomepageSectionType;
  name: string;
  enabled: boolean;
  show_heading: boolean;
  title: string;
  subtitle: string;
  description: string;
  cta_label: string;
  cta_url: string;
  show_cta: boolean;
  source: string;
  layout: string;
  item_limit: number;
  bg_style: 'default' | 'subtle' | 'dark';
  desktop_visible: boolean;
  mobile_visible: boolean;
  settings: Record<string, unknown>;
}

export interface ProductCardConfig {
  card_layout: 'default' | 'compact' | 'centered';
  image_aspect: '3/4' | '4/5' | '1/1' | '4/3';
  image_fit: 'cover' | 'contain';
  image_bg: string;
  card_bg: string;
  show_border: boolean;
  border_radius: string;
  hover_effect: 'zoom' | 'lift' | 'none';
  show_name: boolean;
  show_brand: boolean;
  show_category: boolean;
  show_club: boolean;
  show_season: boolean;
  show_price: boolean;
  show_badge: boolean;
  show_availability: boolean;
  show_favorite: boolean;
  show_custom_attributes?: boolean;
}

export interface CatalogSettingsConfig {
  default_sort: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
  products_per_page: number;
  pagination_mode: 'pagination' | 'load_more';
  grid_columns: 3 | 4;
  show_search: boolean;
  show_filters: boolean;
  show_sorting: boolean;
  show_breadcrumbs: boolean;
  enabled_filters: {
    entity_type: boolean;
    category: boolean;
    brand: boolean;
    club: boolean;
    season: boolean;
    product_type: boolean;
    price_range: boolean;
    availability: boolean;
    collections?: boolean;
    dynamic_attributes?: boolean;
  };
}

export interface ProductDetailConfig {
  show_breadcrumbs: boolean;
  show_price: boolean;
  show_description: boolean;
  show_specifications: boolean;
  show_availability: boolean;
  show_brand: boolean;
  show_club: boolean;
  show_size_chart: boolean;
  show_related_products: boolean;
  show_share_button: boolean;
  show_favorite_button: boolean;
  show_external_cta: boolean;
  show_whatsapp_button: boolean;
  show_image_attribution: boolean;
  whatsapp_cta_label: string;
}

export interface FooterColumnLink {
  label: string;
  url: string;
  is_external?: boolean;
}

export interface FooterColumn {
  id: string;
  title: string;
  enabled: boolean;
  links: FooterColumnLink[];
}

export interface FooterConfig {
  enabled: boolean;
  show_logo: boolean;
  description: string;
  copyright_text: string;
  powered_by_text: string;
  powered_by_url: string;
  bg_color: string;
  text_color: string;
  show_contact_info: boolean;
  show_social_links: boolean;
  columns: FooterColumn[];
}

export interface ContactConfig {
  email: string;
  email_enabled: boolean;
  whatsapp_number: string;
  whatsapp_enabled: boolean;
  whatsapp_default_message: string;
  instagram_url: string;
  instagram_label: string;
  instagram_enabled: boolean;
  tiktok_url: string;
  tiktok_enabled: boolean;
  facebook_url: string;
  facebook_enabled: boolean;
  youtube_url: string;
  youtube_enabled: boolean;
  linkedin_url: string;
  linkedin_enabled: boolean;
  pinterest_url: string;
  pinterest_enabled: boolean;
  website_url: string;
  website_label: string;
  website_enabled: boolean;
  description: string;
  store_enabled: boolean;
  store_name: string;
  store_address: string;
  store_hours: string;
  store_appointment_note: string;
  store_map_query: string;
  quick_topics: { label: string; message: string }[];
}

export interface SeoConfig {
  default_title: string;
  title_template: string;
  meta_description: string;
  og_title: string;
  og_description: string;
  og_image: string;
  canonical_base_url: string;
  robots: string;
  sitemap_enabled: boolean;
  product_json_ld_enabled: boolean;
}

export interface FeaturesConfig {
  search_enabled: boolean;
  favorites_enabled: boolean;
  sharing_enabled: boolean;
  prices_enabled: boolean;
  availability_enabled: boolean;
  filters_enabled: boolean;
  sorting_enabled: boolean;
  specifications_enabled: boolean;
  related_products_enabled: boolean;
  clubs_directory_enabled: boolean;
  brands_directory_enabled: boolean;
  categories_directory_enabled: boolean;
  collections_directory_enabled: boolean;
  contact_page_enabled: boolean;
  about_page_enabled: boolean;
  whatsapp_button_enabled: boolean;
  hero_banner_enabled: boolean;
  promo_banner_enabled: boolean;
  breadcrumbs_enabled: boolean;
  social_links_enabled: boolean;
  footer_enabled: boolean;
  featured_products_enabled: boolean;
  recent_products_enabled: boolean;
}

export interface CmsConfigMap {
  identity: CmsIdentityConfig;
  theme: CmsThemeConfig;
  navbar: CmsNavbarConfig;
  banner_settings: CmsBannerSettings;
  homepage_sections: HomepageSection[];
  product_card_settings: ProductCardConfig;
  catalog_settings: CatalogSettingsConfig;
  product_detail_settings: ProductDetailConfig;
  footer: FooterConfig;
  contact_settings: ContactConfig;
  seo: SeoConfig;
  features: FeaturesConfig;
}

export interface CmsConfigEntry<T = unknown> {
  key: string;
  published: T;
  draft: T | null;
  has_draft: boolean;
  updated_at: string;
  published_at: string | null;
}

export interface AdminNavItem {
  id: number;
  location: 'navbar' | 'footer';
  parent_id: number | null;
  column_group: string | null;
  label: string;
  url: string;
  target_type: string;
  is_external: boolean;
  open_new_tab: boolean;
  icon: string | null;
  dropdown_type: 'none' | 'custom' | 'catalog_master' | 'categories' | 'collections' | 'clubs' | 'brands';
  sort_order: number;
  is_active: boolean;
}

export interface AdminPageRecord {
  id: number;
  title: string;
  slug: string;
  nav_label: string | null;
  description: string | null;
  content_html: string | null;
  cover_image_url: string | null;
  layout_settings: Record<string, unknown>;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  status: 'published' | 'draft';
  is_system: boolean;
  is_active: boolean;
  sort_order: number;
  updated_at: string;
}

export interface AdminBannerRecord {
  id: number;
  eyebrow: string | null;
  headline: string;
  description: string | null;
  image_url: string;
  mobile_image_url: string | null;
  link_url: string | null;
  cta_label: string | null;
  show_overlay: boolean;
  text_align: 'left' | 'center' | 'right';
  overlay_opacity: number;
  banner_height: string;
  image_position: string;
  sort_order: number;
  is_active: boolean;
  start_date: string | null;
  end_date: string | null;
}

export interface MediaAsset {
  id: number;
  file_name: string;
  file_path: string | null;
  url: string;
  mime_type: string;
  file_size: number;
  width: number | null;
  height: number | null;
  alt_text: string | null;
  source_url: string | null;
  source_platform: string | null;
  attribution: string | null;
  permission_status: 'official' | 'licensed' | 'creative_commons' | 'authorized' | 'pending' | 'unverified';
  is_external: boolean;
  created_at: string;
}

export interface AdminProductRow {
  id: number;
  category_id: number;
  brand_id: number | null;
  club_id: number | null;
  size_chart_id: number | null;
  name: string;
  slug: string;
  sku: string | null;
  season: string | null;
  product_type: string | null;
  color: string | null;
  material: string | null;
  price: number | null;
  currency: string;
  stock_status: string | null;
  status: 'published' | 'draft' | 'archived';
  is_featured: boolean;
  is_published: boolean;
  category_name: string;
  brand_name: string | null;
  club_name: string | null;
  collection_names?: string | null;
  primary_image: string | null;
  updated_at: string;
}

export interface AdminCategory {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  icon?: string | null;
  size_chart_id: number | null;
  layout_type?: string;
  filter_config?: Record<string, unknown> | null;
  attribute_group_ids?: number[];
  sort_order: number;
  is_featured: boolean;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  product_count: number;
}

export interface AdminBrand {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_image_url: string | null;
  description: string | null;
  country: string | null;
  website_url: string | null;
  size_chart_id: number | null;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  product_count: number;
}

export interface AdminClub {
  id: number;
  name: string;
  short_name: string | null;
  slug: string;
  entity_type: 'club' | 'national_team';
  league: string | null;
  country: string | null;
  logo_url: string | null;
  cover_image_url: string | null;
  description: string | null;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  product_count: number;
}

export interface AdminCollection {
  id: number;
  name: string;
  short_name?: string | null;
  slug: string;
  collection_type?: string;
  subtitle: string | null;
  country?: string | null;
  logo_url?: string | null;
  description: string | null;
  image_url: string | null;
  filter_type: 'manual' | 'product_type' | 'entity_type' | 'category' | 'brand' | 'collection_type';
  filter_value: string | null;
  display_style?: 'logo_grid' | 'image_grid' | 'cards' | 'carousel' | 'list';
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
  seo_title?: string | null;
  seo_description?: string | null;
  legacy_club_id?: number | null;
  product_count: number;
  product_ids: number[];
}

export type AttributeDataType =
  | 'text'
  | 'number'
  | 'decimal'
  | 'select'
  | 'multiselect'
  | 'boolean'
  | 'color'
  | 'date'
  | 'url'
  | 'measurement';

export interface AdminAttributeDefinition {
  id: number;
  name: string;
  attr_key: string;
  description: string | null;
  data_type: AttributeDataType;
  unit: string | null;
  options: string[];
  default_value: string | null;
  is_required: boolean;
  is_filterable: boolean;
  is_searchable: boolean;
  show_on_detail: boolean;
  show_on_card: boolean;
  sort_order: number;
  is_active: boolean;
  group_ids?: number[];
  group_name?: string;
}

export interface AdminAttributeGroup {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  attribute_ids: number[];
  category_ids: number[];
}

export interface AdminVariantRow {
  id: number;
  product_id: number;
  product_name: string;
  product_slug: string;
  category_name: string;
  variant_group: string;
  variant_label: string;
  sku: string | null;
  image_url: string | null;
  is_available: boolean;
  price_override: number | null;
  sort_order: number;
}

export interface AdminSizeChart {
  id: number;
  name: string;
  slug: string;
  unit: 'cm' | 'in';
  columns: string[];
  rows: Record<string, string>[];
  notes: string | null;
  is_default: boolean;
  is_active: boolean;
  updated_at?: string;
}

export interface RevisionRecord {
  id: number;
  config_key: string;
  snapshot: unknown;
  action: 'publish' | 'restore' | 'seed';
  note: string | null;
  created_by_email: string | null;
  created_at: string;
}

export interface ActivityLogRecord {
  id: number;
  admin_user_id: number | null;
  admin_email: string | null;
  admin_name: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  summary: string;
  ip_address: string | null;
  created_at: string;
}

export type MasterGroupKey =
  | 'product_type'
  | 'season'
  | 'stock_status'
  | 'condition_status'
  | 'authenticity_status'
  | 'currency'
  | 'attribute_key'
  | 'size_preset';

export interface AdminMasterOption {
  id: number;
  group_key: MasterGroupKey;
  label: string;
  value: string;
  sort_order: number;
  is_active: boolean;
}
