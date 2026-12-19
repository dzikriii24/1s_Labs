import type {
  Brand,
  CatalogFacets,
  Category,
  Club,
  Collection,
  HomePayload,
  NavigationPayload,
  PaginationMeta,
  ProductDetail,
  ProductSummary,
  PublicNavItem,
  PublicPageMeta,
  SiteSettings,
} from '../types/catalog';
import type { CmsConfigMap } from '../admin/types';

const API_BASE = '/api';

function isPreviewRequest(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('preview') === '1';
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const preview = isPreviewRequest();
  const fullPath = preview
    ? `${path}${path.includes('?') ? '&' : '?'}preview=1`
    : path;
  const res = await fetch(`${API_BASE}${fullPath}`, {
    headers: { Accept: 'application/json' },
    credentials: preview ? 'include' : 'same-origin',
    signal,
  });
  const data = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed (${res.status})`) as Error & { status?: number };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

function buildQuery(params: Record<string, string | number | undefined | null | Record<string, string>>): string {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (key === 'attrs' && val && typeof val === 'object') {
      Object.entries(val as Record<string, string>).forEach(([ak, av]) => {
        if (av !== undefined && av !== null && String(av).trim() !== '') {
          qs.set(`attr[${ak}]`, String(av).trim());
        }
      });
      return;
    }
    if (val !== undefined && val !== null && typeof val !== 'object' && String(val).trim() !== '') {
      qs.set(key, String(val).trim());
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export const catalogApi = {
  getBootstrap(signal?: AbortSignal) {
    return fetchJson<{
      ok: boolean;
      preview_mode: boolean;
      settings: SiteSettings;
      cms: Partial<CmsConfigMap>;
      navbar_items: PublicNavItem[];
      pages: Record<string, PublicPageMeta>;
    }>('/bootstrap', signal);
  },

  getPage(slug: string, signal?: AbortSignal) {
    return fetchJson<{ ok: boolean; page: PublicPageMeta }>(`/pages/${encodeURIComponent(slug)}`, signal);
  },

  getHome(signal?: AbortSignal) {
    return fetchJson<HomePayload>('/home', signal);
  },

  getSettings(signal?: AbortSignal) {
    return fetchJson<{ ok: boolean; settings: SiteSettings }>('/settings', signal);
  },

  getNavigation(signal?: AbortSignal) {
    return fetchJson<NavigationPayload>('/navigation', signal);
  },

  getHealth(signal?: AbortSignal) {
    return fetchJson<{
      ok: boolean;
      counts: {
        clubs: number;
        national_teams: number;
        categories: number;
        brands: number;
        collections: number;
        products: number;
      };
    }>('/health', signal);
  },

  getProducts(
    params: {
      q?: string;
      category?: string;
      brand?: string;
      club?: string;
      collection?: string;
      entity_type?: string;
      season?: string;
      type?: string;
      availability?: string;
      min_price?: string;
      max_price?: string;
      attrs?: Record<string, string>;
      sort?: string;
      page?: number;
      limit?: number;
      ids?: string;
    } = {},
    signal?: AbortSignal
  ) {
    return fetchJson<{
      ok: boolean;
      products: ProductSummary[];
      pagination: PaginationMeta;
      facets: CatalogFacets;
    }>(`/products${buildQuery(params)}`, signal);
  },

  getProduct(slug: string, signal?: AbortSignal) {
    return fetchJson<{
      ok: boolean;
      product: ProductDetail;
      related_products: ProductSummary[];
      default_whatsapp: string;
    }>(`/products/${encodeURIComponent(slug)}`, signal);
  },

  getCategories(signal?: AbortSignal) {
    return fetchJson<{ ok: boolean; categories: Category[] }>('/categories', signal);
  },

  getCategory(
    slug: string,
    params: {
      q?: string;
      entity_type?: string;
      brand?: string;
      club?: string;
      collection?: string;
      season?: string;
      type?: string;
      min_price?: string;
      max_price?: string;
      attrs?: Record<string, string>;
      sort?: string;
      page?: number;
    } = {},
    signal?: AbortSignal
  ) {
    return fetchJson<{
      ok: boolean;
      category: Category;
      products: ProductSummary[];
      pagination: PaginationMeta;
      facets: CatalogFacets;
    }>(`/categories/${encodeURIComponent(slug)}${buildQuery(params)}`, signal);
  },

  getBrands(signal?: AbortSignal) {
    return fetchJson<{ ok: boolean; brands: Brand[] }>('/brands', signal);
  },

  getBrand(
    slug: string,
    params: {
      q?: string;
      entity_type?: string;
      category?: string;
      club?: string;
      collection?: string;
      season?: string;
      type?: string;
      min_price?: string;
      max_price?: string;
      attrs?: Record<string, string>;
      sort?: string;
      page?: number;
    } = {},
    signal?: AbortSignal
  ) {
    return fetchJson<{
      ok: boolean;
      brand: Brand;
      products: ProductSummary[];
      pagination: PaginationMeta;
      facets: CatalogFacets;
    }>(`/brands/${encodeURIComponent(slug)}${buildQuery(params)}`, signal);
  },

  getClubs(params: { type?: 'club' | 'national_team'; league?: string; q?: string } = {}, signal?: AbortSignal) {
    return fetchJson<{ ok: boolean; clubs: Club[] }>(`/clubs${buildQuery(params)}`, signal);
  },

  getClub(
    slug: string,
    params: {
      q?: string;
      category?: string;
      season?: string;
      type?: string;
      brand?: string;
      min_price?: string;
      max_price?: string;
      attrs?: Record<string, string>;
      sort?: string;
      page?: number;
    } = {},
    signal?: AbortSignal
  ) {
    return fetchJson<{
      ok: boolean;
      club: Club;
      products: ProductSummary[];
      pagination: PaginationMeta;
      facets: CatalogFacets;
    }>(`/clubs/${encodeURIComponent(slug)}${buildQuery(params)}`, signal);
  },

  getCollections(params: { collection_type?: string; q?: string } = {}, signal?: AbortSignal) {
    return fetchJson<{ ok: boolean; collections: Collection[] }>(`/collections${buildQuery(params)}`, signal);
  },

  getCollection(
    slug: string,
    params: {
      q?: string;
      entity_type?: string;
      category?: string;
      season?: string;
      type?: string;
      brand?: string;
      club?: string;
      min_price?: string;
      max_price?: string;
      attrs?: Record<string, string>;
      sort?: string;
      page?: number;
    } = {},
    signal?: AbortSignal
  ) {
    return fetchJson<{
      ok: boolean;
      collection: Collection;
      products: ProductSummary[];
      pagination: PaginationMeta;
      facets: CatalogFacets;
    }>(`/collections/${encodeURIComponent(slug)}${buildQuery(params)}`, signal);
  },

  search(q: string, signal?: AbortSignal) {
    return fetchJson<{
      ok: boolean;
      query: string;
      products: ProductSummary[];
      clubs: Club[];
      collections?: Collection[];
      categories: Category[];
      brands: Brand[];
      suggestions: {
        clubs: Pick<Club, 'id' | 'name' | 'short_name' | 'slug' | 'logo_url' | 'entity_type'>[];
        categories: Pick<Category, 'id' | 'name' | 'slug'>[];
      };
    }>(`/search${buildQuery({ q })}`, signal);
  },
};

