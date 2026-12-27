/**
 * Modular Application Logic & Safe Client-Side State Manager (Task 5)
 *
 * Pure ES6+ module with zero React dependency:
 * - Real-time search, category filtering, and sorting
 * - Cart CRUD and totals calculation
 * - Safe localStorage caching (with TTL), cart persistence, and preferences
 *   that recover gracefully from corrupted or unavailable storage.
 */

export const STORAGE_KEYS = {
  productsCache: 'flipkart_audit_demo_products_cache_v1',
  cart: 'flipkart_audit_demo_cart_v1',
  preferences: 'flipkart_audit_demo_prefs_v1',
};

export const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

export const VALID_SORT_OPTIONS = ['default', 'price-asc', 'price-desc', 'alpha-asc', 'alpha-desc'];

export const DEFAULT_PREFERENCES = {
  searchQuery: '',
  category: 'all',
  sortBy: 'default',
};

/* --------------------------------------------------------------------------
   Safe localStorage helpers
   -------------------------------------------------------------------------- */

function resolveStorage(storage) {
  if (storage) return storage;
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function safeReadJson(key, fallback, storage) {
  const store = resolveStorage(storage);
  if (!store) return { value: fallback, recovered: false };

  let raw = null;
  try {
    raw = store.getItem(key);
  } catch {
    return { value: fallback, recovered: true };
  }

  if (raw === null || raw === '') {
    return { value: fallback, recovered: false };
  }

  try {
    return { value: JSON.parse(raw), recovered: false };
  } catch {
    // Remove corrupted payload so subsequent reads stay clean
    try {
      store.removeItem(key);
    } catch {
      // Ignore cleanup failures
    }
    return { value: fallback, recovered: true };
  }
}

export function safeWriteJson(key, value, storage) {
  const store = resolveStorage(storage);
  if (!store) return false;

  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Handles QuotaExceededError or blocked storage in private mode
    return false;
  }
}

/* --------------------------------------------------------------------------
   Product cache persistence (TTL-aware)
   -------------------------------------------------------------------------- */

function isValidCachedProduct(item) {
  return (
    item &&
    typeof item === 'object' &&
    Number.isFinite(Number(item.id)) &&
    Number(item.id) > 0 &&
    typeof item.title === 'string' &&
    item.title.trim().length > 0 &&
    Number.isFinite(Number(item.price)) &&
    Number(item.price) >= 0 &&
    typeof item.category === 'string' &&
    item.category.trim().length > 0
  );
}

export function saveProductsCache(products, { storage, now = Date.now() } = {}) {
  if (!Array.isArray(products)) return false;
  const cleanProducts = products.filter(isValidCachedProduct);
  return safeWriteJson(
    STORAGE_KEYS.productsCache,
    { cachedAt: now, products: cleanProducts },
    storage
  );
}

export function loadProductsCache({ storage, now = Date.now(), ttlMs = CACHE_TTL_MS } = {}) {
  const { value, recovered } = safeReadJson(STORAGE_KEYS.productsCache, null, storage);

  if (
    !value ||
    typeof value !== 'object' ||
    !Number.isFinite(Number(value.cachedAt)) ||
    !Array.isArray(value.products)
  ) {
    return { products: [], cachedAt: null, isFresh: false, recovered: recovered || value !== null };
  }

  const validProducts = value.products.filter(isValidCachedProduct);
  if (validProducts.length === 0) {
    return { products: [], cachedAt: null, isFresh: false, recovered: true };
  }

  const ageMs = now - Number(value.cachedAt);
  const isFresh = ageMs >= 0 && ageMs <= ttlMs;

  return {
    products: validProducts,
    cachedAt: Number(value.cachedAt),
    isFresh,
    recovered: validProducts.length !== value.products.length || recovered,
  };
}

/* --------------------------------------------------------------------------
   User preferences persistence
   -------------------------------------------------------------------------- */

export function sanitizePreferences(raw) {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_PREFERENCES };

  const searchQuery =
    typeof raw.searchQuery === 'string' ? raw.searchQuery.slice(0, 80) : '';
  const category =
    typeof raw.category === 'string' && raw.category.trim() ? raw.category.trim() : 'all';
  const sortBy = VALID_SORT_OPTIONS.includes(raw.sortBy) ? raw.sortBy : 'default';

  return { searchQuery, category, sortBy };
}

export function loadPreferences({ storage } = {}) {
  const { value, recovered } = safeReadJson(STORAGE_KEYS.preferences, null, storage);
  const sanitized = sanitizePreferences(value);
  return { preferences: sanitized, recovered };
}

export function savePreferences(preferences, { storage } = {}) {
  return safeWriteJson(STORAGE_KEYS.preferences, sanitizePreferences(preferences), storage);
}

/* --------------------------------------------------------------------------
   Cart state management & persistence
   -------------------------------------------------------------------------- */

export function sanitizeCartItems(raw) {
  if (!Array.isArray(raw)) return [];

  const merged = new Map();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const id = Number(item.id);
    const price = Number(item.price);
    const quantity = Math.floor(Number(item.quantity));
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    const category = typeof item.category === 'string' ? item.category.trim() : '';
    const image = typeof item.image === 'string' ? item.image.trim() : '';

    if (
      !Number.isFinite(id) ||
      id <= 0 ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !title
    ) {
      continue;
    }

    const existing = merged.get(id);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + quantity);
    } else {
      merged.set(id, {
        id,
        title,
        price,
        category,
        image,
        quantity: Math.min(99, quantity),
      });
    }
  }

  return [...merged.values()];
}

export function loadCart({ storage } = {}) {
  const { value, recovered } = safeReadJson(STORAGE_KEYS.cart, [], storage);
  const items = sanitizeCartItems(value);
  const hadInvalidEntries =
    Array.isArray(value) && value.length > 0 && items.length !== value.length;

  return { items, recovered: recovered || hadInvalidEntries || (value !== null && !Array.isArray(value)) };
}

export function saveCart(items, { storage } = {}) {
  return safeWriteJson(STORAGE_KEYS.cart, sanitizeCartItems(items), storage);
}

export function addToCart(items, product) {
  if (!isValidCachedProduct(product)) return sanitizeCartItems(items);

  const safeItems = sanitizeCartItems(items);
  const existing = safeItems.find((item) => item.id === product.id);
  if (existing) {
    return safeItems.map((item) =>
      item.id === product.id ? { ...item, quantity: Math.min(99, item.quantity + 1) } : item
    );
  }

  return [
    ...safeItems,
    {
      id: product.id,
      title: product.title,
      price: product.price,
      category: product.category,
      image: product.image || '',
      quantity: 1,
    },
  ];
}

export function updateCartQuantity(items, productId, nextQuantity) {
  const id = Number(productId);
  const qty = Math.floor(Number(nextQuantity));
  const safeItems = sanitizeCartItems(items);

  if (!Number.isFinite(id) || id <= 0) return safeItems;
  if (!Number.isFinite(qty) || qty <= 0) {
    return safeItems.filter((item) => item.id !== id);
  }

  const clamped = Math.min(99, qty);
  return safeItems.map((item) => (item.id === id ? { ...item, quantity: clamped } : item));
}

export function removeFromCart(items, productId) {
  const id = Number(productId);
  return sanitizeCartItems(items).filter((item) => item.id !== id);
}

export function clearCart() {
  return [];
}

export function getCartSummary(items) {
  const safeItems = sanitizeCartItems(items);
  let totalQuantity = 0;
  let subtotal = 0;

  for (const item of safeItems) {
    totalQuantity += item.quantity;
    subtotal += item.price * item.quantity;
  }

  return {
    uniqueItems: safeItems.length,
    totalQuantity,
    subtotal: Number(subtotal.toFixed(2)),
  };
}

/* --------------------------------------------------------------------------
   Dynamic search, category filtering, and sorting
   -------------------------------------------------------------------------- */

export function extractCategories(products, apiCategories = []) {
  const set = new Set();
  for (const cat of apiCategories) {
    if (typeof cat === 'string' && cat.trim()) set.add(cat.trim());
  }
  for (const product of products) {
    if (product?.category && typeof product.category === 'string') {
      set.add(product.category.trim());
    }
  }
  return ['all', ...[...set].sort((a, b) => a.localeCompare(b))];
}

export function formatCategoryLabel(category) {
  if (category === 'all') return 'All Categories';
  return String(category)
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function formatCurrency(amount) {
  const num = Number(amount);
  const safe = Number.isFinite(num) ? num : 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(safe);
}

export function filterAndSortProducts(
  products,
  { searchQuery = '', category = 'all', sortBy = 'default' } = {}
) {
  if (!Array.isArray(products)) return [];

  const normalizedQuery = String(searchQuery || '').trim().toLowerCase();
  const normalizedCategory = String(category || 'all').trim().toLowerCase();

  const filtered = products.filter((product) => {
    if (!isValidCachedProduct(product)) return false;

    const matchesCategory =
      normalizedCategory === 'all' || product.category.toLowerCase() === normalizedCategory;
    if (!matchesCategory) return false;

    if (!normalizedQuery) return true;

    const haystack = [product.title, product.category, product.description || '']
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const sorted = [...filtered];
  switch (sortBy) {
    case 'price-asc':
      sorted.sort((a, b) => a.price - b.price || a.title.localeCompare(b.title));
      break;
    case 'price-desc':
      sorted.sort((a, b) => b.price - a.price || a.title.localeCompare(b.title));
      break;
    case 'alpha-asc':
      sorted.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'alpha-desc':
      sorted.sort((a, b) => b.title.localeCompare(a.title));
      break;
    default:
      break;
  }

  return sorted;
}
