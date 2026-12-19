export interface SiteSettings {
  platform_name?: string;
  platform_tagline?: string;
  platform_developer?: string;
  hero_eyebrow?: string;
  hero_headline?: string;
  hero_description?: string;
  hero_cta_label?: string;
  hero_cta_url?: string;
  hero_image_url?: string;
  contact_email?: string;
  contact_whatsapp?: string;
  contact_instagram?: string;
  contact_website?: string;
  contact_location?: string;
  store_name?: string;
  store_address?: string;
  store_hours?: string;
  store_appointment_note?: string;
  store_map_query?: string;
  [key: string]: string | undefined;
}

export interface Category {
  id: number;
  parent_id?: number | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  icon?: string | null;
  layout_type?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  product_count: number;
  subcategories?: Category[];
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
  cover_image_url: string | null;
  description: string | null;
  country: string | null;
  website_url: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  product_count: number;
}

export interface Club {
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
  seo_title?: string | null;
  seo_description?: string | null;
  is_featured?: boolean;
  product_count: number;
}

export interface Collection {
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
  seo_title?: string | null;
  seo_description?: string | null;
  is_featured?: boolean;
  product_count: number;
}

export interface ProductImage {
  id: number;
  image_url: string;
  alt_text: string | null;
  source_url: string | null;
  source_platform: string | null;
  attribution: string | null;
  permission_status: 'official' | 'licensed' | 'creative_commons' | 'authorized' | 'pending' | 'unverified';
  is_primary: boolean;
  sort_order: number;
}

export interface ProductAttribute {
  id: number;
  attribute_id?: number | null;
  attr_key?: string | null;
  attribute_name: string;
  attribute_value: string;
  unit?: string | null;
  data_type?: string;
  show_on_detail?: boolean;
  show_on_card?: boolean;
}

export interface ProductVariant {
  id: number;
  variant_group: string;
  variant_label: string;
  sku?: string | null;
  image_url?: string | null;
  attribute_values?: Record<string, string> | null;
  is_available: boolean;
  price_override: number | null;
}

export interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  sku?: string | null;
  badge: string | null;
  season: string | null;
  product_type: string | null;
  color: string | null;
  material?: string | null;
  short_description?: string | null;
  description: string | null;
  price: number | null;
  currency: string;
  stock_status: string | null;
  condition_status: string | null;
  authenticity_status: string | null;
  external_url: string | null;
  whatsapp_number: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  is_featured: boolean;
  created_at: string;
  primary_image: string | null;
  primary_image_alt: string | null;
  category: { id: number; name: string; slug: string } | null;
  brand: { id: number; name: string; slug: string; logo_url: string | null } | null;
  club: {
    id: number;
    name: string;
    short_name: string | null;
    slug: string;
    entity_type: 'club' | 'national_team';
    logo_url: string | null;
  } | null;
  collections?: {
    id: number;
    name: string;
    slug: string;
    collection_type?: string;
    logo_url?: string | null;
  }[];
  card_attributes?: {
    attr_key: string | null;
    attribute_name: string;
    attribute_value: string;
    unit: string | null;
  }[];
}

export interface SizeChart {
  id: number;
  name: string;
  slug: string;
  unit: string;
  columns: string[];
  rows: Record<string, string>[];
  notes: string | null;
}

export interface ProductDetail extends ProductSummary {
  images: ProductImage[];
  attributes: ProductAttribute[];
  variants: ProductVariant[];
  size_chart?: SizeChart | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

export interface DynamicAttributeFacet {
  attr_key: string;
  name: string;
  data_type: string;
  unit: string | null;
  values: { value: string; count: number }[];
}

export interface CatalogFacets {
  seasons: string[];
  product_types: string[];
  availabilities?: string[];
  price_range: { min: number | null; max: number | null };
  categories?: { id: number; name: string; slug: string; parent_id?: number | null; product_count: number }[];
  brands?: { id: number; name: string; slug: string; product_count: number }[];
  clubs?: {
    id: number;
    name: string;
    short_name: string | null;
    slug: string;
    entity_type: 'club' | 'national_team';
    logo_url?: string | null;
    product_count: number;
  }[];
  collections?: {
    id: number;
    name: string;
    short_name?: string | null;
    slug: string;
    collection_type?: string;
    logo_url?: string | null;
    display_style?: string;
    product_count: number;
  }[];
  dynamic_attributes?: DynamicAttributeFacet[];
}

export interface HeroBannerSlide {
  id: number;
  eyebrow: string | null;
  headline: string;
  description: string | null;
  image_url: string;
  mobile_image_url?: string | null;
  link_url: string | null;
  cta_label?: string | null;
  show_overlay?: boolean;
  text_align?: 'left' | 'center' | 'right';
  overlay_opacity?: number;
  banner_height?: string;
  image_position?: string;
  sort_order: number;
}

export interface PublicNavItem {
  id: number;
  parent_id: number | null;
  column_group: string | null;
  label: string;
  url: string;
  target_type: string;
  is_external: boolean;
  open_new_tab: boolean;
  icon: string | null;
  dropdown_type: string;
  sort_order: number;
  children: PublicNavItem[];
}

export interface PublicPageMeta {
  id: number;
  title: string;
  slug: string;
  nav_label: string | null;
  description: string | null;
  content_html?: string | null;
  cover_image_url: string | null;
  layout_settings: Record<string, unknown>;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  status: 'published' | 'draft';
  is_system: boolean;
  is_active: boolean;
}

export interface NavigationPayload {
  ok: boolean;
  categories: Pick<Category, 'id' | 'name' | 'slug' | 'product_count'>[];
  collections: Pick<Collection, 'id' | 'name' | 'short_name' | 'slug' | 'collection_type' | 'subtitle' | 'logo_url' | 'image_url' | 'display_style' | 'product_count'>[];
  clubs: Pick<Club, 'id' | 'name' | 'short_name' | 'slug' | 'entity_type' | 'league' | 'logo_url' | 'product_count'>[];
  national_teams: Pick<Club, 'id' | 'name' | 'short_name' | 'slug' | 'entity_type' | 'league' | 'logo_url' | 'product_count'>[];
  brands: Pick<Brand, 'id' | 'name' | 'slug' | 'country' | 'logo_url' | 'product_count'>[];
  seasons: string[];
  product_types: string[];
}

export interface HomePayload {
  ok: boolean;
  settings: SiteSettings;
  banners?: HeroBannerSlide[];
  featured_products: ProductSummary[];
  recent_products: ProductSummary[];
  clubs: Club[];
  national_teams: Club[];
  collections: Collection[];
  categories: Category[];
  brands: Brand[];
}
