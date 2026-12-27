/**
 * Task 6 Capstone Full-Stack API Client
 *
 * Talks to the Express backend's /api/auth/* and /api/items/* endpoints
 * backed by Neon PostgreSQL. Keeps session metadata safely in localStorage.
 */

export const AUTH_STORAGE_KEY = 'flipkart_audit_capstone_session_v1';

const getBaseUrl = () => {
  const configured = import.meta.env?.VITE_API_BASE_URL;
  return configured ? configured.replace(/\/+$/, '') : '';
};

export class CapstoneApiError extends Error {
  constructor(message, { status = null, kind = 'network' } = {}) {
    super(message);
    this.name = 'CapstoneApiError';
    this.status = status;
    this.kind = kind;
  }
}

export function loadStoredSession() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed.token !== 'string' ||
      !parsed.token ||
      !parsed.user ||
      typeof parsed.user.email !== 'string'
    ) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session) {
  try {
    if (!session) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota or private browsing errors safely
  }
}

async function request(path, { method = 'GET', body, token, signal, fetchImpl = globalThis.fetch } = {}) {
  const baseUrl = getBaseUrl();
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetchImpl(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new CapstoneApiError(
      'Backend API is unreachable. Check your connection or wait if the preview server is waking up.',
      { kind: 'network' }
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const kind =
      response.status === 503
        ? 'unavailable'
        : response.status === 401
          ? 'unauthorized'
          : response.status === 400
            ? 'validation'
            : response.status === 404
              ? 'not_found'
              : 'http';
    throw new CapstoneApiError(
      data?.message || `Request failed with HTTP ${response.status}.`,
      { status: response.status, kind }
    );
  }

  return data;
}

export async function loginDemoSession({ email, password, name }, options) {
  return request('/api/auth/login', {
    ...options,
    method: 'POST',
    body: { email, password, name },
  });
}

export async function fetchCurrentSession(token, options) {
  return request('/api/auth/me', { ...options, token });
}

export async function logoutDemoSession(token, options) {
  return request('/api/auth/logout', { ...options, method: 'POST', token });
}

export async function fetchCapstoneItems({ search = '', category = 'all', sort = 'newest' } = {}, options) {
  const params = new URLSearchParams();
  if (search.trim()) params.set('search', search.trim());
  if (category && category !== 'all') params.set('category', category);
  if (sort) params.set('sort', sort);
  const query = params.toString();
  return request(`/api/items${query ? `?${query}` : ''}`, options);
}

export async function createCapstoneItem(item, token, options) {
  return request('/api/items', { ...options, method: 'POST', body: item, token });
}

export async function updateCapstoneItem(id, item, token, options) {
  return request(`/api/items/${id}`, { ...options, method: 'PUT', body: item, token });
}

export async function deleteCapstoneItem(id, token, options) {
  return request(`/api/items/${id}`, { ...options, method: 'DELETE', token });
}
