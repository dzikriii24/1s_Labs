import type { ActiveFilterState } from '../components/ProductFilters';

export function parseFilterParams(
  searchParams: URLSearchParams,
  defaultSort = 'newest'
): ActiveFilterState {
  const attrs: Record<string, string> = {};
  searchParams.forEach((value, key) => {
    const match = /^attr\[([a-z0-9_]+)\]$/i.exec(key);
    if (match && value.trim() !== '') {
      attrs[match[1]] = value.trim();
    }
  });

  return {
    q: searchParams.get('q') || '',
    entity_type: searchParams.get('entity_type') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    club: searchParams.get('club') || '',
    collection: searchParams.get('collection') || '',
    season: searchParams.get('season') || '',
    type: searchParams.get('type') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    attrs,
    sort: searchParams.get('sort') || defaultSort,
  };
}

export function buildUpdatedSearchParams(
  current: URLSearchParams,
  patch: Partial<ActiveFilterState> & { page?: number }
): URLSearchParams {
  const next = new URLSearchParams(current);

  Object.entries(patch).forEach(([k, v]) => {
    if (k === 'attrs' && v && typeof v === 'object') {
      Object.entries(v as Record<string, string>).forEach(([ak, av]) => {
        const paramKey = `attr[${ak}]`;
        if (!av || String(av).trim() === '') {
          next.delete(paramKey);
        } else {
          next.set(paramKey, String(av).trim());
        }
      });
      return;
    }
    if (v === undefined || v === null || String(v).trim() === '') {
      next.delete(k);
    } else {
      next.set(k, String(v).trim());
    }
  });

  if (!('page' in patch)) {
    next.delete('page');
  }
  return next;
}
