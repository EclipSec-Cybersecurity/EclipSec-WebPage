import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CSRF_COOKIE_NAME,
  apiRequest,
  clearCsrfCookie,
  ctfAction,
  getApiBaseUrl,
  getCsrfToken,
  removeAuthData,
} from '../../lib/api';

describe('API Client (src/lib/api.ts)', () => {
  beforeEach(() => {
    localStorage.clear();
    clearCsrfCookie();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    clearCsrfCookie();
  });

  it('reads CSRF token from cookie and clears auth state completely', () => {
    localStorage.setItem('eclipsec_ctf_user', JSON.stringify({ username: 'neo' }));
    localStorage.setItem('eclipsec_token', 'legacy-token');
    document.cookie = `${CSRF_COOKIE_NAME}=csrf-secret-value; path=/`;

    expect(getCsrfToken()).toBe('csrf-secret-value');

    removeAuthData();

    expect(getCsrfToken()).toBeNull();
    expect(localStorage.getItem('eclipsec_ctf_user')).toBeNull();
    expect(localStorage.getItem('eclipsec_token')).toBeNull();
  });

  it('resolves API base URL correctly without trailing slashes', () => {
    const url = getApiBaseUrl();
    expect(typeof url).toBe('string');
    expect(url.endsWith('/')).toBe(false);
  });

  it('sends credentials include and never injects Authorization Bearer headers', async () => {
    localStorage.setItem('eclipsec_token', 'should-never-be-sent');
    document.cookie = `${CSRF_COOKIE_NAME}=csrf-token-123; path=/`;

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok' }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const result = await apiRequest<{ status: string }>('/api/v1/test', {
      headers: { Authorization: 'Bearer injected-token' },
    });

    expect(result).toEqual({ status: 'ok' });
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const requestInit = mockFetch.mock.calls[0][1] as RequestInit;
    const headers = requestInit.headers as Headers;
    expect(requestInit.credentials).toBe('include');
    expect(headers.get('Authorization')).toBeNull();
    expect(headers.get('X-CSRF-Token')).toBeNull();
    expect(headers.get('Content-Type')).toBe('application/json');
  });

  it('attaches X-CSRF-Token on mutating requests in apiRequest and ctfAction', async () => {
    document.cookie = `${CSRF_COOKIE_NAME}=csrf-xyz-999; path=/`;

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, message: 'ok' }),
    });
    vi.stubGlobal('fetch', mockFetch);

    await apiRequest('/api/v1/challenges/web-001/submit', {
      method: 'POST',
      body: JSON.stringify({ flag: 'EclipSec{sample}' }),
    });

    const apiInit = mockFetch.mock.calls[0][1] as RequestInit;
    expect(apiInit.credentials).toBe('include');
    expect((apiInit.headers as Headers).get('X-CSRF-Token')).toBe('csrf-xyz-999');

    await ctfAction('state');

    const ctfInit = mockFetch.mock.calls[1][1] as RequestInit;
    expect(ctfInit.credentials).toBe('include');
    expect((ctfInit.headers as Headers).get('X-CSRF-Token')).toBe('csrf-xyz-999');
    expect((ctfInit.headers as Headers).get('Authorization')).toBeNull();
  });

  it('handles 204 No Content responses correctly', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 204,
    });
    vi.stubGlobal('fetch', mockFetch);

    const result = await apiRequest('/api/v1/no-content');
    expect(result).toEqual({});
  });

  it('clears auth data and throws structured error message on 401 responses', async () => {
    localStorage.setItem('eclipsec_ctf_user', JSON.stringify({ username: 'neo' }));
    document.cookie = `${CSRF_COOKIE_NAME}=csrf-token-401; path=/`;

    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ detail: 'Credenciales inválidas' }),
    });
    vi.stubGlobal('fetch', mockFetch);

    await expect(apiRequest('/api/v1/auth/session/login', { method: 'POST' })).rejects.toThrow(
      'Credenciales inválidas'
    );
    expect(localStorage.getItem('eclipsec_ctf_user')).toBeNull();
    expect(getCsrfToken()).toBeNull();
  });
});
