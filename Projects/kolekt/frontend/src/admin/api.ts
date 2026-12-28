import type {
  ActivityLogRecord,
  AdminAttributeDefinition,
  AdminAttributeGroup,
  AdminBannerRecord,
  AdminBrand,
  AdminCategory,
  AdminClub,
  AdminCollection,
  AdminMasterOption,
  AdminNavItem,
  AdminPageRecord,
  AdminProductRow,
  AdminSizeChart,
  AdminUser,
  AdminVariantRow,
  CmsConfigEntry,
  CmsConfigMap,
  MasterGroupKey,
  MediaAsset,
  RevisionRecord,
} from './types';

let csrfToken = '';

export function setAdminCsrfToken(token: string) {
  csrfToken = token;
}

export function getAdminCsrfToken(): string {
  return csrfToken;
}

export class AdminApiError extends Error {
  status: number;
  data: Record<string, unknown>;
  constructor(message: string, status: number, data: Record<string, unknown> = {}) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function req<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };

  if (!(init.body instanceof FormData) && init.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (!['GET', 'HEAD'].includes(method) && csrfToken) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  const res = await fetch(`/api/admin${path}`, {
    ...init,
    credentials: 'include',
    headers,
  });

  const data = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
  if (!res.ok || data.ok === false) {
    throw new AdminApiError(data.error || `Request failed (${res.status})`, res.status, data);
  }
  return data as T;
}

function qs(params: Record<string, string | number | undefined | null | Record<string, string>>): string {
  const s = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (k === 'attrs' && v && typeof v === 'object') {
      Object.entries(v as Record<string, string>).forEach(([ak, av]) => {
        if (av !== undefined && av !== null && String(av).trim() !== '') {
          s.set(`attr[${ak}]`, String(av).trim());
        }
      });
      return;
    }
    if (v !== undefined && v !== null && typeof v !== 'object' && String(v).trim() !== '') {
      s.set(k, String(v).trim());
    }
  });
  const str = s.toString();
  return str ? `?${str}` : '';
}

export const adminApi = {
  // Auth
  login: (email: string, password: string) =>
    req<{ ok: true; user: AdminUser; csrf_token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => req<{ ok: true }>('/auth/logout', { method: 'POST' }),
  me: () => req<{ ok: true; user: AdminUser; csrf_token: string }>('/auth/me'),

  // Profile & sessions
  updateProfile: (payload: { name: string; email: string }) =>
    req<{ ok: true; user: AdminUser }>('/profile', { method: 'PUT', body: JSON.stringify(payload) }),
  changePassword: (current_password: string, new_password: string) =>
    req<{ ok: true; message: string }>('/profile/password', {
      method: 'PUT',
      body: JSON.stringify({ current_password, new_password }),
    }),
  getSessions: () =>
    req<{
      ok: true;
      sessions: {
        id: number;
        ip_address: string | null;
        user_agent: string | null;
        expires_at: string;
        last_used_at: string;
        created_at: string;
        is_current: boolean;
      }[];
    }>('/sessions'),
  revokeSession: (id: number) => req<{ ok: true }>(`/sessions/${id}`, { method: 'DELETE' }),

  // Admin Users
  getUsers: () => req<{ ok: true; users: AdminUser[] }>('/users'),
  createUser: (payload: { name: string; email: string; role: string; password: string; is_active?: boolean }) =>
    req<{ ok: true; id: number }>('/users', { method: 'POST', body: JSON.stringify(payload) }),
  updateUser: (id: number, payload: { name: string; email?: string; role: string; is_active: boolean; password?: string }) =>
    req<{ ok: true }>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteUser: (id: number) => req<{ ok: true }>(`/users/${id}`, { method: 'DELETE' }),

  // Dashboard
  getDashboard: () =>
    req<{
      ok: true;
      stats: Record<string, number>;
      recent_products: AdminProductRow[];
      recent_activity: ActivityLogRecord[];
      pending_drafts: { config_key: string; updated_at: string; published_at: string | null }[];
      last_published_at: string | null;
    }>('/dashboard'),

  // CMS Config & Revisions
  getAllConfig: () => req<{ ok: true; configs: { [K in keyof CmsConfigMap]: CmsConfigEntry<CmsConfigMap[K]> } }>('/cms/config'),
  getConfig: <K extends keyof CmsConfigMap>(key: K) =>
    req<{ ok: true } & CmsConfigEntry<CmsConfigMap[K]>>(`/cms/config/${key}`),
  saveDraft: <K extends keyof CmsConfigMap>(key: K, data: CmsConfigMap[K]) =>
    req<{ ok: true; key: string; has_draft: boolean }>(`/cms/config/${key}/draft`, {
      method: 'PUT',
      body: JSON.stringify({ data }),
    }),
  publishConfig: <K extends keyof CmsConfigMap>(key: K, data?: CmsConfigMap[K], note?: string) =>
    req<{ ok: true; key: string; published: CmsConfigMap[K]; has_draft: boolean }>(`/cms/config/${key}/publish`, {
      method: 'POST',
      body: JSON.stringify({ data, note }),
    }),
  discardDraft: (key: keyof CmsConfigMap) =>
    req<{ ok: true; key: string }>(`/cms/config/${key}/discard`, { method: 'POST' }),
  publishAll: () => req<{ ok: true; published_keys: string[] }>('/cms/publish-all', { method: 'POST' }),
  getRevisions: (key?: string) => req<{ ok: true; revisions: RevisionRecord[] }>(`/cms/revisions${qs({ key })}`),
  restoreRevision: (id: number, mode: 'publish' | 'draft' = 'publish') =>
    req<{ ok: true; key: string; mode: string }>(`/cms/revisions/${id}/restore`, {
      method: 'POST',
      body: JSON.stringify({ mode }),
    }),

  // Navigation
  getNavItems: (location: 'navbar' | 'footer' = 'navbar') =>
    req<{ ok: true; items: AdminNavItem[] }>(`/navigation${qs({ location })}`),
  createNavItem: (payload: Partial<AdminNavItem>) =>
    req<{ ok: true; id: number }>('/navigation', { method: 'POST', body: JSON.stringify(payload) }),
  updateNavItem: (id: number, payload: Partial<AdminNavItem>) =>
    req<{ ok: true }>(`/navigation/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteNavItem: (id: number) => req<{ ok: true }>(`/navigation/${id}`, { method: 'DELETE' }),
  reorderNavItems: (ids: number[]) =>
    req<{ ok: true }>('/navigation/reorder', { method: 'PUT', body: JSON.stringify({ ids }) }),

  // Pages
  getPages: () => req<{ ok: true; pages: AdminPageRecord[] }>('/pages'),
  getPage: (id: number) => req<{ ok: true; page: AdminPageRecord }>(`/pages/${id}`),
  createPage: (payload: Partial<AdminPageRecord>) =>
    req<{ ok: true; id: number; slug: string }>('/pages', { method: 'POST', body: JSON.stringify(payload) }),
  updatePage: (id: number, payload: Partial<AdminPageRecord>) =>
    req<{ ok: true; slug: string }>(`/pages/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePage: (id: number) => req<{ ok: true }>(`/pages/${id}`, { method: 'DELETE' }),

  // Banners
  getBanners: () => req<{ ok: true; banners: AdminBannerRecord[] }>('/banners'),
  createBanner: (payload: Partial<AdminBannerRecord>) =>
    req<{ ok: true; id: number }>('/banners', { method: 'POST', body: JSON.stringify(payload) }),
  updateBanner: (id: number, payload: Partial<AdminBannerRecord>) =>
    req<{ ok: true }>(`/banners/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBanner: (id: number) => req<{ ok: true }>(`/banners/${id}`, { method: 'DELETE' }),
  reorderBanners: (ids: number[]) =>
    req<{ ok: true }>('/banners/reorder', { method: 'PUT', body: JSON.stringify({ ids }) }),

  // Products
  getProducts: (params: Record<string, string | number | undefined | Record<string, string>>) =>
    req<{
      ok: true;
      products: AdminProductRow[];
      pagination: { page: number; limit: number; total: number; total_pages: number };
      status_counts?: { all: number; published: number; draft: number; archived: number; featured: number };
      facets?: {
        availabilities: { value: string; count: number }[];
        dynamic_attributes: {
          attr_key: string;
          name: string;
          unit: string | null;
          values: { value: string; count: number }[];
        }[];
      };
    }>(`/products${qs(params)}`),
  getProduct: (id: number) => req<{ ok: true; product: Record<string, unknown> }>(`/products/${id}`),
  createProduct: (payload: Record<string, unknown>) =>
    req<{ ok: true; id: number }>('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: number, payload: Record<string, unknown>) =>
    req<{ ok: true; id: number }>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id: number) => req<{ ok: true }>(`/products/${id}`, { method: 'DELETE' }),
  duplicateProduct: (id: number) =>
    req<{ ok: true; id: number; slug: string }>(`/products/${id}/duplicate`, { method: 'POST' }),
  bulkProducts: (ids: number[], action: string, category_id?: number) =>
    req<{ ok: true; affected: number }>('/products/bulk', {
      method: 'POST',
      body: JSON.stringify({ ids, action, category_id }),
    }),
  importProductsCsv: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return req<{ ok: true; created: number; errors: string[] }>('/products/import', { method: 'POST', body: fd });
  },

  // Categories
  getCategories: () => req<{ ok: true; categories: AdminCategory[] }>('/categories'),
  createCategory: (payload: Partial<AdminCategory>) =>
    req<{ ok: true; id: number; slug: string }>('/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id: number, payload: Partial<AdminCategory>) =>
    req<{ ok: true; slug: string }>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id: number, reassignTo?: number) =>
    req<{ ok: true }>(`/categories/${id}${qs({ reassign_to: reassignTo })}`, { method: 'DELETE' }),

  // Brands
  getBrands: () => req<{ ok: true; brands: AdminBrand[] }>('/brands'),
  createBrand: (payload: Partial<AdminBrand>) =>
    req<{ ok: true; id: number; slug: string }>('/brands', { method: 'POST', body: JSON.stringify(payload) }),
  updateBrand: (id: number, payload: Partial<AdminBrand>) =>
    req<{ ok: true; slug: string }>(`/brands/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBrand: (id: number) => req<{ ok: true }>(`/brands/${id}`, { method: 'DELETE' }),

  // Clubs
  getClubs: () => req<{ ok: true; clubs: AdminClub[] }>('/clubs'),
  createClub: (payload: Partial<AdminClub>) =>
    req<{ ok: true; id: number; slug: string }>('/clubs', { method: 'POST', body: JSON.stringify(payload) }),
  updateClub: (id: number, payload: Partial<AdminClub>) =>
    req<{ ok: true; slug: string }>(`/clubs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteClub: (id: number) => req<{ ok: true }>(`/clubs/${id}`, { method: 'DELETE' }),

  // Collections
  getCollections: () => req<{ ok: true; collections: AdminCollection[] }>('/collections'),
  createCollection: (payload: Partial<AdminCollection>) =>
    req<{ ok: true; id: number; slug: string }>('/collections', { method: 'POST', body: JSON.stringify(payload) }),
  updateCollection: (id: number, payload: Partial<AdminCollection>) =>
    req<{ ok: true; slug: string }>(`/collections/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCollection: (id: number) => req<{ ok: true }>(`/collections/${id}`, { method: 'DELETE' }),

  // Size Charts
  getSizeCharts: () => req<{ ok: true; size_charts: AdminSizeChart[] }>('/size-charts'),
  createSizeChart: (payload: Partial<AdminSizeChart>) =>
    req<{ ok: true; id: number }>('/size-charts', { method: 'POST', body: JSON.stringify(payload) }),
  updateSizeChart: (id: number, payload: Partial<AdminSizeChart>) =>
    req<{ ok: true }>(`/size-charts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSizeChart: (id: number) => req<{ ok: true }>(`/size-charts/${id}`, { method: 'DELETE' }),

  // Media
  getMedia: (params: Record<string, string | number | undefined> = {}) =>
    req<{
      ok: true;
      assets: MediaAsset[];
      pagination: { page: number; limit: number; total: number; total_pages: number };
    }>(`/media${qs(params)}`),
  uploadMedia: (files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('files[]', f));
    return req<{ ok: true; assets: MediaAsset[]; errors: string[] }>('/media/upload', { method: 'POST', body: fd });
  },
  addExternalMedia: (payload: {
    url: string;
    file_name?: string;
    alt_text?: string;
    source_url?: string;
    source_platform?: string;
    attribution?: string;
    permission_status?: string;
  }) => req<{ ok: true; asset: MediaAsset; duplicate?: boolean }>('/media/external', { method: 'POST', body: JSON.stringify(payload) }),
  updateMedia: (id: number, payload: Partial<MediaAsset>) =>
    req<{ ok: true }>(`/media/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getMediaUsage: (id: number) =>
    req<{ ok: true; usages: { resource: string; table: string; count: number }[] }>(`/media/${id}/usage`),
  deleteMedia: (id: number, force = false) =>
    req<{ ok: true }>(`/media/${id}${force ? '?force=1' : ''}`, { method: 'DELETE' }),

  // Master Data Options
  getMasters: (group?: MasterGroupKey, activeOnly = false) =>
    req<{ ok: true; options: AdminMasterOption[]; grouped: Record<MasterGroupKey, AdminMasterOption[]> }>(
      `/masters${qs({ group, active: activeOnly ? '1' : undefined })}`
    ),
  createMaster: (payload: { group_key: MasterGroupKey; label: string; value?: string; sort_order?: number; is_active?: boolean }) =>
    req<{ ok: true; option: AdminMasterOption }>('/masters', { method: 'POST', body: JSON.stringify(payload) }),
  updateMaster: (id: number, payload: { label: string; value?: string; sort_order?: number; is_active?: boolean }) =>
    req<{ ok: true }>(`/masters/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteMaster: (id: number) => req<{ ok: true }>(`/masters/${id}`, { method: 'DELETE' }),

  // Dynamic Attributes & Groups
  getAttributes: () =>
    req<{ ok: true; attributes: AdminAttributeDefinition[]; groups: AdminAttributeGroup[] }>('/attributes'),
  createAttribute: (payload: Partial<AdminAttributeDefinition>) =>
    req<{ ok: true; id: number; attr_key: string }>('/attributes', { method: 'POST', body: JSON.stringify(payload) }),
  updateAttribute: (id: number, payload: Partial<AdminAttributeDefinition>) =>
    req<{ ok: true }>(`/attributes/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAttribute: (id: number) => req<{ ok: true }>(`/attributes/${id}`, { method: 'DELETE' }),

  createAttributeGroup: (payload: Partial<AdminAttributeGroup>) =>
    req<{ ok: true; id: number; slug: string }>('/attribute-groups', { method: 'POST', body: JSON.stringify(payload) }),
  updateAttributeGroup: (id: number, payload: Partial<AdminAttributeGroup>) =>
    req<{ ok: true; slug: string }>(`/attribute-groups/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteAttributeGroup: (id: number) => req<{ ok: true }>(`/attribute-groups/${id}`, { method: 'DELETE' }),

  getCategoryAttributes: (categoryId: number) =>
    req<{ ok: true; attributes: AdminAttributeDefinition[] }>(`/categories/${categoryId}/attributes`),

  // Product Variants Overview
  getVariants: (q?: string) =>
    req<{ ok: true; variants: AdminVariantRow[] }>(`/variants${qs({ q })}`),
  updateVariant: (id: number, payload: Partial<AdminVariantRow>) =>
    req<{ ok: true }>(`/variants/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteVariant: (id: number) => req<{ ok: true }>(`/variants/${id}`, { method: 'DELETE' }),

  // Activity logs
  getActivity: (params: Record<string, string | number | undefined> = {}) =>
    req<{
      ok: true;
      logs: ActivityLogRecord[];
      pagination: { page: number; limit: number; total: number; total_pages: number };
    }>(`/activity${qs(params)}`),
};
