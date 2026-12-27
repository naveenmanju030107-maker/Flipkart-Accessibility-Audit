import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  ApiClientError,
  fetchCategories,
  fetchProducts,
  normalizeProduct,
} from '../../frontend/src/services/api.js';
import {
  STORAGE_KEYS,
  addToCart,
  clearCart,
  filterAndSortProducts,
  getCartSummary,
  loadCart,
  loadPreferences,
  loadProductsCache,
  removeFromCart,
  saveCart,
  savePreferences,
  saveProductsCache,
  updateCartQuantity,
} from '../../frontend/src/services/app.js';
import CatalogSection from '../../frontend/src/components/CatalogSection.jsx';
import { runAxeAudit } from './axeHelper.js';

const SAMPLE_PRODUCTS = [
  {
    id: 1,
    title: 'Canvas Backpack',
    price: 49.99,
    category: "men's clothing",
    description: 'Durable everyday backpack with laptop sleeve.',
    image: 'https://fakestoreapi.com/img/backpack.jpg',
    rating: { rate: 4.5, count: 120 },
  },
  {
    id: 2,
    title: 'USB-C SSD Drive',
    price: 89.5,
    category: 'electronics',
    description: 'Fast portable solid state drive for backups.',
    image: 'https://fakestoreapi.com/img/ssd.jpg',
    rating: { rate: 4.8, count: 310 },
  },
  {
    id: 3,
    title: 'Alpha Silver Ring',
    price: 24.0,
    category: 'jewelery',
    description: 'Minimal brushed sterling silver band.',
    image: 'https://fakestoreapi.com/img/ring.jpg',
    rating: { rate: 4.1, count: 55 },
  },
];

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

describe('Task 5 — REST API Client (api.js)', () => {
  it('fetches and normalizes valid products', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        ...SAMPLE_PRODUCTS,
        { id: 'bad', title: '', price: -5, category: '' }, // filtered out
      ],
    });

    const products = await fetchProducts({ fetchImpl: mockFetch });
    expect(mockFetch).toHaveBeenCalledWith(
      'https://fakestoreapi.com/products',
      expect.objectContaining({ method: 'GET' })
    );
    expect(products).toHaveLength(3);
    expect(products[0].id).toBe(1);
  });

  it('strips unsafe image URL schemes during normalization', () => {
    const normalized = normalizeProduct({
      id: 9,
      title: 'Test Item',
      price: 10,
      category: 'electronics',
      image: 'javascript:alert(1)',
    });
    expect(normalized.image).toBe('');
  });

  it('throws structured ApiClientError on HTTP failure', async () => {
    const mockFetch = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchProducts({ fetchImpl: mockFetch })).rejects.toMatchObject({
      name: 'ApiClientError',
      kind: 'http',
      status: 503,
      retryable: true,
    });
  });

  it('throws structured ApiClientError on network failure', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(fetchProducts({ fetchImpl: mockFetch })).rejects.toMatchObject({
      name: 'ApiClientError',
      kind: 'network',
      retryable: true,
    });
  });

  it('throws validation error on non-array payload and invalid JSON', async () => {
    const nonArrayFetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ foo: 'bar' }) });
    await expect(fetchProducts({ fetchImpl: nonArrayFetch })).rejects.toMatchObject({
      kind: 'validation',
    });

    const badJsonFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token');
      },
    });
    await expect(fetchProducts({ fetchImpl: badJsonFetch })).rejects.toMatchObject({
      kind: 'validation',
    });
  });

  it('distinguishes timeout from external abort', async () => {
    const hangingFetch = vi.fn((_, { signal }) =>
      new Promise((_, reject) => {
        signal.addEventListener('abort', () => {
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        });
      })
    );

    await expect(fetchProducts({ fetchImpl: hangingFetch, timeoutMs: 20 })).rejects.toMatchObject({
      kind: 'timeout',
      retryable: true,
    });

    const controller = new AbortController();
    controller.abort();
    await expect(
      fetchProducts({ fetchImpl: hangingFetch, signal: controller.signal })
    ).rejects.toMatchObject({
      kind: 'abort',
      retryable: false,
    });
  });

  it('fetches and deduplicates categories and rejects bad formats', async () => {
    const goodFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ['electronics', ' electronics ', 'jewelery', '', 42],
    });
    const categories = await fetchCategories({ fetchImpl: goodFetch });
    expect(categories).toEqual(['electronics', 'jewelery']);

    const badFetch = vi.fn().mockResolvedValue({ ok: true, json: async () => 'not-an-array' });
    await expect(fetchCategories({ fetchImpl: badFetch })).rejects.toBeInstanceOf(ApiClientError);
  });
});

describe('Task 5 — Application Logic & Safe localStorage State (app.js)', () => {
  it('filters by search query and category in real time', () => {
    expect(filterAndSortProducts(SAMPLE_PRODUCTS, { searchQuery: 'solid state' })).toHaveLength(1);
    expect(filterAndSortProducts(SAMPLE_PRODUCTS, { category: 'jewelery' })).toHaveLength(1);
    expect(
      filterAndSortProducts(SAMPLE_PRODUCTS, { category: 'electronics', searchQuery: 'backpack' })
    ).toHaveLength(0);
  });

  it('sorts products by price low-to-high, high-to-low, and alphabetically', () => {
    const asc = filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'price-asc' });
    expect(asc.map((p) => p.id)).toEqual([3, 1, 2]);

    const desc = filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'price-desc' });
    expect(desc.map((p) => p.id)).toEqual([2, 1, 3]);

    const alphaAsc = filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'alpha-asc' });
    expect(alphaAsc.map((p) => p.title)).toEqual([
      'Alpha Silver Ring',
      'Canvas Backpack',
      'USB-C SSD Drive',
    ]);

    const alphaDesc = filterAndSortProducts(SAMPLE_PRODUCTS, { sortBy: 'alpha-desc' });
    expect(alphaDesc.map((p) => p.title)).toEqual([
      'USB-C SSD Drive',
      'Canvas Backpack',
      'Alpha Silver Ring',
    ]);
  });

  it('manages cart items and calculates accurate totals', () => {
    let cart = [];
    cart = addToCart(cart, SAMPLE_PRODUCTS[0]);
    cart = addToCart(cart, SAMPLE_PRODUCTS[0]);
    cart = addToCart(cart, SAMPLE_PRODUCTS[2]);
    expect(getCartSummary(cart)).toEqual({
      uniqueItems: 2,
      totalQuantity: 3,
      subtotal: 123.98,
    });

    cart = updateCartQuantity(cart, SAMPLE_PRODUCTS[0].id, 1);
    expect(getCartSummary(cart).totalQuantity).toBe(2);

    cart = updateCartQuantity(cart, SAMPLE_PRODUCTS[0].id, 0);
    expect(cart).toHaveLength(1);

    cart = removeFromCart(cart, SAMPLE_PRODUCTS[2].id);
    expect(cart).toEqual([]);

    cart = addToCart(cart, SAMPLE_PRODUCTS[1]);
    expect(clearCart()).toEqual([]);
  });

  it('caches products with TTL and recovers safely from corrupted localStorage', () => {
    const storage = createMemoryStorage();
    const t0 = 1_000_000;

    expect(saveProductsCache(SAMPLE_PRODUCTS, { storage, now: t0 })).toBe(true);
    const fresh = loadProductsCache({ storage, now: t0 + 1000, ttlMs: 10_000 });
    expect(fresh.isFresh).toBe(true);
    expect(fresh.products).toHaveLength(3);

    const expired = loadProductsCache({ storage, now: t0 + 20_000, ttlMs: 10_000 });
    expect(expired.isFresh).toBe(false);
    expect(expired.products).toHaveLength(3);

    // Corrupt JSON
    storage.setItem(STORAGE_KEYS.productsCache, '{broken-json');
    const recoveredCache = loadProductsCache({ storage });
    expect(recoveredCache.products).toEqual([]);
    expect(recoveredCache.recovered).toBe(true);
    expect(storage.getItem(STORAGE_KEYS.productsCache)).toBeNull();

    // Corrupt cart with negative qty & junk entries
    storage.setItem(
      STORAGE_KEYS.cart,
      JSON.stringify([
        { id: 1, title: 'Valid', price: 10, quantity: 2 },
        { id: 2, title: 'Bad Qty', price: 10, quantity: -3 },
        'garbage',
      ])
    );
    const recoveredCart = loadCart({ storage });
    expect(recoveredCart.recovered).toBe(true);
    expect(recoveredCart.items).toHaveLength(1);

    // Corrupt preferences
    storage.setItem(
      STORAGE_KEYS.preferences,
      JSON.stringify({ searchQuery: 999, category: 'electronics', sortBy: 'invalid-sort' })
    );
    const recoveredPrefs = loadPreferences({ storage });
    expect(recoveredPrefs.preferences).toEqual({
      searchQuery: '',
      category: 'electronics',
      sortBy: 'default',
    });

    // Unavailable / quota-throwing storage
    const failingStorage = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: () => {
        throw new Error('SecurityError');
      },
    };
    expect(saveCart(SAMPLE_PRODUCTS, { storage: failingStorage })).toBe(false);
    expect(savePreferences({ searchQuery: 'ssd', category: 'all', sortBy: 'price-asc' }, { storage: failingStorage })).toBe(false);
    expect(loadCart({ storage: failingStorage }).items).toEqual([]);
  });
});

describe('Task 5 — CatalogSection UI Integration & Accessibility', () => {
  beforeEach(() => {
    const memoryStorage = createMemoryStorage();
    Object.defineProperty(window, 'localStorage', {
      value: memoryStorage,
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows loading skeletons, loads products, supports search/sort/keyboard tabs, persists cart, and passes axe-core', async () => {
    let resolveProducts;
    const productsPromise = new Promise((resolve) => {
      resolveProducts = resolve;
    });

    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (String(url).endsWith('/products/categories')) {
          return Promise.resolve({
            ok: true,
            json: async () => ['electronics', 'jewelery', "men's clothing"],
          });
        }
        return productsPromise;
      })
    );

    const user = userEvent.setup();
    const { container, unmount } = render(<CatalogSection />);

    // Loading skeletons shown while API is in flight
    expect(screen.getByLabelText(/loading demo products/i)).toBeInTheDocument();
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-busy', 'true');

    // Resolve API data
    resolveProducts({
      ok: true,
      json: async () => SAMPLE_PRODUCTS,
    });

    const list = await screen.findByRole('list', { name: /demo product catalog list/i });
    expect(within(list).getAllByRole('article')).toHaveLength(3);

    // Search filtering updates DOM dynamically
    const searchInput = screen.getByRole('searchbox', { name: /search demo products/i });
    await user.type(searchInput, 'backpack');
    expect(within(screen.getByRole('list', { name: /demo product catalog list/i })).getAllByRole('article')).toHaveLength(1);
    await user.clear(searchInput);

    // Sorting updates order
    const sortSelect = screen.getByRole('combobox', { name: /sort products/i });
    await user.selectOptions(sortSelect, 'price-asc');
    let titles = within(screen.getByRole('list', { name: /demo product catalog list/i }))
      .getAllByRole('heading', { level: 3 })
      .map((el) => el.textContent);
    expect(titles).toEqual(['Alpha Silver Ring', 'Canvas Backpack', 'USB-C SSD Drive']);

    // Keyboard tab navigation (ArrowRight moves to next tab & filters)
    const allTab = screen.getByRole('tab', { name: 'All Categories' });
    allTab.focus();
    await user.keyboard('{ArrowRight}');
    const electronicsTab = screen.getByRole('tab', { name: 'Electronics' });
    expect(electronicsTab).toHaveFocus();
    expect(electronicsTab).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByRole('list', { name: /demo product catalog list/i })).getAllByRole('article')).toHaveLength(1);

    await user.keyboard('{Home}');
    expect(allTab).toHaveFocus();

    // Add item to persistent cart
    await user.click(screen.getByRole('button', { name: /add canvas backpack to demo cart/i }));
    expect(screen.getByRole('heading', { level: 3, name: /demo cart \(1\)/i })).toBeInTheDocument();

    const axeResults = await runAxeAudit(container);
    expect(axeResults.violations).toEqual([]);

    // Unmount & remount to confirm cart & preferences restored from localStorage
    unmount();
    render(<CatalogSection />);
    expect(await screen.findByRole('heading', { level: 3, name: /demo cart \(1\)/i })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /sort products/i })).toHaveValue('price-asc');
  });

  it('displays error banner on API failure and recovers on Retry', async () => {
    let callCount = 0;
    vi.stubGlobal(
      'fetch',
      vi.fn((url) => {
        if (String(url).endsWith('/products/categories')) {
          return Promise.resolve({ ok: true, json: async () => ['electronics'] });
        }
        callCount += 1;
        if (callCount === 1) {
          return Promise.reject(new TypeError('Offline'));
        }
        return Promise.resolve({ ok: true, json: async () => SAMPLE_PRODUCTS });
      })
    );

    const user = userEvent.setup();
    const { container } = render(<CatalogSection />);

    const alert = await screen.findByLabelText(/demo catalog api error/i);
    expect(alert).toHaveAttribute('aria-live', 'assertive');
    expect(alert).toHaveTextContent(/could not reach fakestoreapi/i);
    expect(screen.queryByText(/no demo products match your criteria/i)).not.toBeInTheDocument();

    const errorAxe = await runAxeAudit(container);
    expect(errorAxe.violations).toEqual([]);

    await user.click(within(alert).getByRole('button', { name: /retry/i }));
    await waitFor(() => {
      expect(screen.queryByLabelText(/demo catalog api error/i)).not.toBeInTheDocument();
    });
    expect(
      within(screen.getByRole('list', { name: /demo product catalog list/i })).getAllByRole('article')
    ).toHaveLength(3);
  });
});
