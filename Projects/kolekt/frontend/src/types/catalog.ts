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
  [key: string]: string | undefined;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  product_count: number;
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
  is_featured?: boolean;
  product_count: number;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  image_url: string | null;
  filter_type: 'manual' | 'product_type' | 'entity_type' | 'category';
  filter_value: string | null;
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
  attribute_name: string;
  attribute_value: string;
}

export interface ProductVariant {
  id: number;
  variant_group: string;
  variant_label: string;
  is_available: boolean;
  price_override: number | null;
}

export interface ProductSummary {
  id: number;
  name: string;
  slug: string;
  badge: string | null;
  season: string | null;
  product_type: string | null;
  color: string | null;
  description: string | null;
  price: number | null;
  currency: string;
  stock_status: string | null;
  condition_status: string | null;
  authenticity_status: string | null;
  external_url: string | null;
  whatsapp_number: string | null;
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

export interface CatalogFacets {
  seasons: string[];
  product_types: string[];
  price_range: { min: number | null; max: number | null };
  categories?: { id: number; name: string; slug: string; product_count: number }[];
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
}

export interface HeroBannerSlide {
  id: number;
  eyebrow: string | null;
  headline: string;
  description: string | null;
  image_url: string;
  link_url: string | null;
  sort_order: number;
}

export interface NavigationPayload {
  ok: boolean;
  categories: Pick<Category, 'id' | 'name' | 'slug' | 'product_count'>[];
  collections: Pick<Collection, 'id' | 'name' | 'slug' | 'subtitle' | 'product_count'>[];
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

