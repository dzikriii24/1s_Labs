const TOKEN_STORAGE_KEY = 'wpscout_1slabs_token';
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    setStoredToken(null);
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    throw new Error('Authentication session expired. Please sign in again.');
  }

  if (!response.ok) {
    let errorMessage = `HTTP Error ${response.status}`;
    try {
      const errData = await response.json();
      if (errData.detail) errorMessage = errData.detail;
    } catch {
      // ignore
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

export async function downloadCsvExport(payload: {
  export_type: string;
  domain_ids?: number[];
  columns?: string[];
}): Promise<void> {
  const token = getStoredToken();
  const response = await fetch(`${API_BASE}/api/export/csv`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ ...payload, preview_only: false }),
  });

  if (!response.ok) {
    throw new Error('Failed to generate CSV export file.');
  }

  const disposition = response.headers.get('Content-Disposition') || '';
  let filename = `wpscout_1slabs_${payload.export_type}.csv`;
  const match = disposition.match(/filename="([^"]+)"/);
  if (match && match[1]) {
    filename = match[1];
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

