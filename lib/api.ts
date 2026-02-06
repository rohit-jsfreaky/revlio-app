import { getAuthToken } from '@/lib/auth-token';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:3000';

export function apiUrl(path: string) {
  if (!path.startsWith('/')) {
    return `${API_BASE_URL}/${path}`;
  }

  return `${API_BASE_URL}${path}`;
}

export async function apiFetch(path: string, options: RequestInit = {}) {
  const token = await getAuthToken();

  const headers = new Headers(options.headers ?? {});

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!headers.has('X-Revlio-Client')) {
    headers.set('X-Revlio-Client', 'mobile');
  }

  return fetch(apiUrl(path), {
    credentials: 'include',
    ...options,
    headers,
  });
}
