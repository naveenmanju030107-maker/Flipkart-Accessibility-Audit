/**
 * Modular RESTful API Client — FakeStoreAPI Demo Sandbox (Task 5)
 *
 * NOTE: Powers a standalone demo product catalog for practicing asynchronous
 * fetch, runtime validation, error handling, and client-side state.
 * This is NOT live Flipkart product data and NOT an audit finding (no F-006).
 */

export const DEFAULT_API_BASE_URL = 'https://fakestoreapi.com';
export const DEFAULT_TIMEOUT_MS = 10000;

/**
 * Structured error thrown by the REST API client so UI layers can render
 * user-friendly messages and decide whether retry makes sense.
 */
export class ApiClientError extends Error {
  /**
   * @param {string} message - User-friendly error message.
   * @param {object} [options]
   * @param {'network'|'timeout'|'http'|'validation'|'abort'} [options.kind]
   * @param {number|null} [options.status]
   * @param {boolean} [options.retryable]
   * @param {unknown} [options.cause]
   */
  constructor(message, { kind = 'network', status = null, retryable = true, cause } = {}) {
    super(message, cause !== undefined ? { cause } : undefined);
    this.name = 'ApiClientError';
    this.kind = kind;
    this.status = status;
    this.retryable = retryable;
  }
}

/**
 * Validates and normalizes a single product record returned by FakeStoreAPI.
 * Returns null if the object is structurally invalid.
 */
export function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const id = Number(raw.id);
  const price = Number(raw.price);
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  const category = typeof raw.category === 'string' ? raw.category.trim() : '';
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  const image = typeof raw.image === 'string' ? raw.image.trim() : '';

  if (
    !Number.isFinite(id) ||
    id <= 0 ||
    !Number.isFinite(price) ||
    price < 0 ||
    !title ||
    !category
  ) {
    return null;
  }

  let safeImage = '';
  if (image) {
    try {
      const parsed = new URL(image);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        safeImage = parsed.href;
      }
    } catch {
      safeImage = '';
    }
  }

  const rawRate = raw.rating && typeof raw.rating === 'object' ? Number(raw.rating.rate) : NaN;
  const rawCount = raw.rating && typeof raw.rating === 'object' ? Number(raw.rating.count) : NaN;

  return {
    id,
    title,
    price,
    category,
    description,
    image: safeImage,
    rating:
      Number.isFinite(rawRate) && Number.isFinite(rawCount)
        ? { rate: rawRate, count: Math.max(0, Math.round(rawCount)) }
        : null,
  };
}

/**
 * Internal fetch helper with timeout, external AbortSignal forwarding,
 * HTTP status checking, and JSON parse error handling.
 */
async function requestJson(url, { fetchImpl = globalThis.fetch, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  if (typeof fetchImpl !== 'function') {
    throw new ApiClientError('Fetch API is not available in this environment.', {
      kind: 'network',
      retryable: false,
    });
  }

  const controller = new AbortController();
  let didTimeout = false;

  const onExternalAbort = () => {
    controller.abort(signal?.reason);
  };

  if (signal) {
    if (signal.aborted) {
      throw new ApiClientError('Request was cancelled.', { kind: 'abort', retryable: false });
    }
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }

  const timerId =
    timeoutMs > 0
      ? setTimeout(() => {
          didTimeout = true;
          controller.abort();
        }, timeoutMs)
      : null;

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiClientError(`API request failed with HTTP ${response.status}.`, {
        kind: 'http',
        status: response.status,
        retryable: response.status >= 500 || response.status === 429 || response.status === 408,
      });
    }

    try {
      return await response.json();
    } catch (parseError) {
      throw new ApiClientError('API returned invalid JSON data.', {
        kind: 'validation',
        status: response.status,
        retryable: true,
        cause: parseError,
      });
    }
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }

    if (error?.name === 'AbortError') {
      if (didTimeout) {
        throw new ApiClientError(`API request timed out after ${Math.round(timeoutMs / 1000)}s.`, {
          kind: 'timeout',
          retryable: true,
          cause: error,
        });
      }
      throw new ApiClientError('Request was cancelled.', {
        kind: 'abort',
        retryable: false,
        cause: error,
      });
    }

    throw new ApiClientError(
      error?.message ? `Network error: ${error.message}` : 'Network error while contacting the API.',
      {
        kind: 'network',
        retryable: true,
        cause: error,
      }
    );
  } finally {
    if (timerId !== null) clearTimeout(timerId);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

/**
 * Fetches and validates the product catalog list from FakeStoreAPI.
 */
export async function fetchProducts({
  baseUrl = DEFAULT_API_BASE_URL,
  fetchImpl,
  signal,
  timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
  const cleanBase = String(baseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
  const payload = await requestJson(`${cleanBase}/products`, {
    fetchImpl,
    signal,
    timeoutMs,
  });

  if (!Array.isArray(payload)) {
    throw new ApiClientError('API returned an unexpected product list format.', {
      kind: 'validation',
      retryable: true,
    });
  }

  const products = payload.map(normalizeProduct).filter(Boolean);
  if (payload.length > 0 && products.length === 0) {
    throw new ApiClientError('API products failed schema validation.', {
      kind: 'validation',
      retryable: true,
    });
  }

  return products;
}

/**
 * Fetches and validates available product category names from FakeStoreAPI.
 */
export async function fetchCategories({
  baseUrl = DEFAULT_API_BASE_URL,
  fetchImpl,
  signal,
  timeoutMs = DEFAULT_TIMEOUT_MS,
} = {}) {
  const cleanBase = String(baseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, '');
  const payload = await requestJson(`${cleanBase}/products/categories`, {
    fetchImpl,
    signal,
    timeoutMs,
  });

  if (!Array.isArray(payload)) {
    throw new ApiClientError('API returned an unexpected categories format.', {
      kind: 'validation',
      retryable: true,
    });
  }

  return [...new Set(payload.filter((item) => typeof item === 'string' && item.trim()).map((c) => c.trim()))];
}
