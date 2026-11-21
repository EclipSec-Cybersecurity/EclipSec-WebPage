import { SITE_CONFIG } from '../config/site';

export const CSRF_COOKIE_NAME = 'eclipsec_csrf';
const USER_STORAGE_KEY = 'eclipsec_ctf_user';
const LEGACY_TOKEN_KEY = 'eclipsec_token';
const LEGACY_USER_KEY = 'eclipsec_user';
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function getCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const cookies = document.cookie ? document.cookie.split(';') : [];
  const prefix = `${CSRF_COOKIE_NAME}=`;

  for (const cookie of cookies) {
    const trimmed = cookie.trim();
    if (trimmed.startsWith(prefix)) {
      const rawValue = trimmed.slice(prefix.length);
      try {
        return rawValue ? decodeURIComponent(rawValue) : null;
      } catch {
        return rawValue || null;
      }
    }
  }
  return null;
}

export function clearCsrfCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${CSRF_COOKIE_NAME}=; Max-Age=0; path=/; SameSite=Lax`;
}

export function removeAuthData(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
    localStorage.removeItem(LEGACY_USER_KEY);
  }
  clearCsrfCookie();
}

export function getApiBaseUrl(): string {
  const envUrl =
    SITE_CONFIG.apiUrl ||
    (typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_API_URL || import.meta.env.NEXT_PUBLIC_API_URL
      : '') ||
    '';

  return envUrl.replace(/\/+$/, '');
}

function buildRequestHeaders(method: string, extraHeaders?: HeadersInit): Headers {
  const headers = new Headers(extraHeaders);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (MUTATING_METHODS.has(method.toUpperCase()) && !headers.has('X-CSRF-Token')) {
    const csrfToken = getCsrfToken();
    if (csrfToken) {
      headers.set('X-CSRF-Token', csrfToken);
    }
  }

  headers.delete('Authorization');
  return headers;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const method = (options.method ?? 'GET').toUpperCase();
  const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const fullUrl = baseUrl ? `${baseUrl}${formattedEndpoint}` : formattedEndpoint;
  const headers = buildRequestHeaders(method, options.headers);

  const response = await fetch(fullUrl, {
    ...options,
    method,
    credentials: 'include',
    headers,
  });

  if (response.status === 401) {
    removeAuthData();
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({
      message: response.statusText || 'Error en la petición',
    }));
    const message = errorBody.message || errorBody.detail || `Error HTTP ${response.status}`;
    throw new Error(message);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}

export interface CtfResponse<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
}

export async function ctfAction<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {}
): Promise<CtfResponse<T>> {
  const baseUrl = getApiBaseUrl();
  const url = baseUrl ? `${baseUrl}/api/ctf-academy` : '/api/ctf-academy';
  const headers = buildRequestHeaders('POST');

  const response = await fetch(url, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: JSON.stringify({ action, ...payload }),
  });

  if (response.status === 401) {
    removeAuthData();
  }

  const json: CtfResponse<T> = await response.json();

  if (!response.ok && !json.ok) {
    throw new Error(json.message || `Error HTTP ${response.status}`);
  }

  return json;
}
