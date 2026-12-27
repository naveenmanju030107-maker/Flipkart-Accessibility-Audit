import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchCategories, fetchProducts } from '../services/api.js';
import {
  addToCart,
  clearCart,
  extractCategories,
  filterAndSortProducts,
  formatCategoryLabel,
  formatCurrency,
  getCartSummary,
  loadCart,
  loadPreferences,
  loadProductsCache,
  removeFromCart,
  saveCart,
  savePreferences,
  saveProductsCache,
  updateCartQuantity,
} from '../services/app.js';

const SKELETON_COUNT = 4;

export default function CatalogSection() {
  const initialCache = useMemo(() => loadProductsCache(), []);
  const initialPrefs = useMemo(() => loadPreferences(), []);
  const initialCart = useMemo(() => loadCart(), []);

  const [products, setProducts] = useState(initialCache.products);
  const [apiCategories, setApiCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  const [dataOrigin, setDataOrigin] = useState(initialCache.products.length > 0 ? 'cache' : 'none');

  const [preferences, setPreferences] = useState(initialPrefs.preferences);
  const [cartItems, setCartItems] = useState(initialCart.items);
  const [liveMessage, setLiveMessage] = useState(
    initialCart.recovered || initialPrefs.recovered || initialCache.recovered
      ? 'Recovered safely from invalid or unavailable localStorage data.'
      : ''
  );

  const tabRefs = useRef([]);

  const loadCatalog = useCallback(async ({ signal, bypassCache = false } = {}) => {
    setIsLoading(true);
    setErrorMessage(null);

    if (!bypassCache) {
      const cached = loadProductsCache();
      if (cached.products.length > 0) {
        setProducts(cached.products);
        setDataOrigin('cache');
        if (cached.isFresh) {
          setIsLoading(false);
          setLiveMessage(`Loaded ${cached.products.length} demo catalog items from local cache.`);
          return;
        }
      }
    }

    try {
      const [fetchedProducts, fetchedCategories] = await Promise.all([
        fetchProducts({ signal }),
        fetchCategories({ signal }).catch(() => []),
      ]);

      setProducts(fetchedProducts);
      setApiCategories(fetchedCategories);
      setDataOrigin('live');
      saveProductsCache(fetchedProducts);
      setLiveMessage(`Loaded ${fetchedProducts.length} demo catalog items from FakeStoreAPI.`);
    } catch (error) {
      if (error?.name === 'AbortError' || error?.kind === 'abort') {
        return;
      }
      setErrorMessage(error?.message || 'Unable to load demo catalog from the REST API.');
      const fallbackCache = loadProductsCache();
      if (fallbackCache.products.length > 0) {
        setProducts(fallbackCache.products);
        setDataOrigin('stale-cache');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadCatalog({ signal: controller.signal });
    return () => controller.abort();
  }, [loadCatalog]);

  useEffect(() => {
    savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    saveCart(cartItems);
  }, [cartItems]);

  const categories = useMemo(
    () => extractCategories(products, apiCategories),
    [products, apiCategories]
  );

  // If saved category is no longer present after API refresh, fall back to "all" safely
  const activeCategory = categories.includes(preferences.category) ? preferences.category : 'all';

  const visibleProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        searchQuery: preferences.searchQuery,
        category: activeCategory,
        sortBy: preferences.sortBy,
      }),
    [products, preferences.searchQuery, activeCategory, preferences.sortBy]
  );

  const cartSummary = useMemo(() => getCartSummary(cartItems), [cartItems]);

  const handleCategoryKeyDown = (event, currentIndex) => {
    let nextIndex = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % categories.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + categories.length) % categories.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = categories.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetCategory = categories[nextIndex];
      setPreferences((prev) => ({ ...prev, category: targetCategory }));
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleAddToCart = (product) => {
    setCartItems((prev) => addToCart(prev, product));
    setLiveMessage(`Added "${product.title}" to demo cart.`);
  };

  const handleUpdateQty = (item, delta) => {
    const nextQty = item.quantity + delta;
    setCartItems((prev) => updateCartQuantity(prev, item.id, nextQty));
    setLiveMessage(
      nextQty <= 0
        ? `Removed "${item.title}" from demo cart.`
        : `Updated "${item.title}" quantity to ${nextQty}.`
    );
  };

  const handleRemoveItem = (item) => {
    setCartItems((prev) => removeFromCart(prev, item.id));
    setLiveMessage(`Removed "${item.title}" from demo cart.`);
  };

  const handleClearCart = () => {
    setCartItems(clearCart());
    setLiveMessage('Cleared all items from demo cart.');
  };

  const handleResetFilters = () => {
    setPreferences({ searchQuery: '', category: 'all', sortBy: 'default' });
    setLiveMessage('Reset demo catalog search, category, and sort preferences.');
  };

  return (
    <section id="demo-catalog" className="section" aria-labelledby="catalog-heading">
      <header className="section-header">
        <div className="catalog-heading-row">
          <div>
            <h2 id="catalog-heading" className="section-title">
              Demo REST API Catalog Sandbox
            </h2>
            <p className="section-description">
              Interactive client-side demo powered by public FakeStoreAPI (<code className="mono">fakestoreapi.com</code>) with real-time search, keyboard-accessible category tabs, sorting, <code className="mono">localStorage</code> caching, and persistent cart state.
            </p>
          </div>
          <span className="status-badge badge-initial">Demo API Data (Not Flipkart)</span>
        </div>
      </header>

      <p className="callout-note catalog-disclaimer">
        <strong className="callout-title">Scope Clarification:</strong> Products shown here come exclusively from FakeStoreAPI for Task 5 DOM/API client verification — they are <strong>not</strong> live Flipkart products and do <strong>not</strong> alter audit findings <span className="mono">F-001</span>–<span className="mono">F-005</span>.
      </p>

      {/* Controls */}
      <form
        className="card catalog-controls"
        aria-label="Demo catalog search and sort controls"
        onSubmit={(event) => event.preventDefault()}
        noValidate
      >
        <div className="catalog-controls-grid">
          <div className="form-field">
            <label htmlFor="catalog-search" className="form-label">
              Search demo products
            </label>
            <input
              id="catalog-search"
              name="catalogSearch"
              type="search"
              className="form-control"
              maxLength={80}
              placeholder="e.g., jacket, ssd, ring, cotton"
              value={preferences.searchQuery}
              onChange={(event) =>
                setPreferences((prev) => ({ ...prev, searchQuery: event.target.value }))
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="catalog-sort" className="form-label">
              Sort products
            </label>
            <select
              id="catalog-sort"
              name="catalogSort"
              className="form-control"
              value={preferences.sortBy}
              onChange={(event) =>
                setPreferences((prev) => ({ ...prev, sortBy: event.target.value }))
              }
            >
              <option value="default">Default API order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="alpha-asc">Alphabetical: A to Z</option>
              <option value="alpha-desc">Alphabetical: Z to A</option>
            </select>
          </div>

          <div className="catalog-refresh-group">
            <button
              type="button"
              className="btn-secondary"
              disabled={isLoading}
              onClick={() => loadCatalog({ bypassCache: true })}
            >
              {isLoading ? 'Loading…' : 'Refresh API'}
            </button>
            {(preferences.searchQuery || activeCategory !== 'all' || preferences.sortBy !== 'default') && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleResetFilters}
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Keyboard-accessible category tabs */}
        <div
          className="catalog-tablist"
          role="tablist"
          aria-label="Filter demo products by category"
        >
          {categories.map((cat, index) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`catalog-tab-${index}`}
                aria-selected={isSelected}
                aria-controls="catalog-results-panel"
                tabIndex={isSelected ? 0 : -1}
                className={`catalog-tab ${isSelected ? 'catalog-tab-active' : ''}`}
                onClick={() => setPreferences((prev) => ({ ...prev, category: cat }))}
                onKeyDown={(event) => handleCategoryKeyDown(event, index)}
              >
                {formatCategoryLabel(cat)}
              </button>
            );
          })}
        </div>
      </form>

      {/* Polite screen-reader announcements */}
      <p className="sr-only" role="status" aria-live="polite">
        {liveMessage || `Showing ${visibleProducts.length} demo products.`}
      </p>

      {/* Error banner */}
      {errorMessage && (
        <div
          className="catalog-error-banner"
          role="status"
          aria-live="assertive"
          aria-atomic="true"
          aria-label="Demo catalog API error"
        >
          <div className="notice-text">
            <strong>Could not reach FakeStoreAPI.</strong> {errorMessage}
            {dataOrigin === 'stale-cache' && (
              <span> Showing previously cached demo items below.</span>
            )}
          </div>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => loadCatalog({ bypassCache: true })}
          >
            Retry
          </button>
        </div>
      )}

      {/* Results & Persistent Cart layout */}
      <div className="catalog-layout">
        <div
          id="catalog-results-panel"
          className="catalog-results"
          role="tabpanel"
          aria-labelledby={`catalog-tab-${Math.max(0, categories.indexOf(activeCategory))}`}
          aria-busy={isLoading}
        >
          <div className="catalog-status-bar">
            <p className="evidence-meta">
              {isLoading
                ? 'Loading demo catalog…'
                : `Showing ${visibleProducts.length} of ${products.length} products`}
            </p>
            {!isLoading && dataOrigin !== 'none' && (
              <span className="status-badge badge-pending">
                {dataOrigin === 'live'
                  ? 'Live API'
                  : dataOrigin === 'cache'
                    ? 'Cached (localStorage)'
                    : 'Stale Cache'}
              </span>
            )}
          </div>

          {isLoading && products.length === 0 ? (
            <ul className="catalog-grid" aria-label="Loading demo products">
              {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
                <li key={`skeleton-${index}`}>
                  <div className="card skeleton-card" aria-hidden="true">
                    <div className="skeleton-box skeleton-image" />
                    <div className="skeleton-box skeleton-line skeleton-line-short" />
                    <div className="skeleton-box skeleton-line" />
                    <div className="skeleton-box skeleton-line skeleton-line-mid" />
                    <div className="skeleton-box skeleton-btn" />
                  </div>
                </li>
              ))}
            </ul>
          ) : errorMessage && products.length === 0 ? null : visibleProducts.length === 0 ? (
            <div className="card empty-state" role="status">
              <h3 className="card-title">No demo products match your criteria</h3>
              <p className="section-description">
                Try adjusting your search query or switching category tabs.
              </p>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleResetFilters}
              >
                Show all demo products
              </button>
            </div>
          ) : (
            <ul className="catalog-grid" aria-label="Demo product catalog list">
              {visibleProducts.map((product) => (
                <li key={product.id}>
                  <article className="card catalog-card" aria-labelledby={`product-title-${product.id}`}>
                    <div className="catalog-image-frame">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.title}
                          className="catalog-image"
                          loading="lazy"
                        />
                      ) : (
                        <span className="catalog-image-fallback">No image</span>
                      )}
                    </div>

                    <div className="catalog-card-body">
                      <span className="status-badge badge-pending catalog-category-pill">
                        {formatCategoryLabel(product.category)}
                      </span>
                      <h3 id={`product-title-${product.id}`} className="catalog-product-title">
                        {product.title}
                      </h3>
                      {product.description && (
                        <p className="catalog-product-desc">{product.description}</p>
                      )}
                    </div>

                    <div className="catalog-card-footer">
                      <div className="catalog-price-block">
                        <span className="catalog-price mono">
                          {formatCurrency(product.price)}
                        </span>
                        {product.rating && (
                          <span className="catalog-rating">
                            {product.rating.rate.toFixed(1)} / 5 ({product.rating.count})
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn-primary catalog-add-btn"
                        aria-label={`Add ${product.title} to demo cart`}
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to cart
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Persistent Demo Cart */}
        <article className="card catalog-cart" aria-labelledby="demo-cart-heading">
          <div className="catalog-cart-header">
            <div>
              <h3 id="demo-cart-heading" className="card-title">
                Demo Cart ({cartSummary.totalQuantity})
              </h3>
              <p className="card-subtitle">Saved in localStorage across refreshes</p>
            </div>
            {cartItems.length > 0 && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleClearCart}
              >
                Clear cart
              </button>
            )}
          </div>

          {cartItems.length === 0 ? (
            <p className="evidence-meta">Your demo cart is empty. Add an item to test persistence.</p>
          ) : (
            <>
              <ul className="catalog-cart-list" aria-label="Items in demo cart">
                {cartItems.map((item) => (
                  <li key={item.id} className="catalog-cart-item">
                    <div className="catalog-cart-item-info">
                      <span className="catalog-cart-item-title">{item.title}</span>
                      <span className="mono evidence-meta">
                        {formatCurrency(item.price)} × {item.quantity}
                      </span>
                    </div>
                    <div className="catalog-cart-item-actions">
                      <button
                        type="button"
                        className="btn-secondary catalog-qty-btn"
                        aria-label={`Decrease quantity of ${item.title}`}
                        onClick={() => handleUpdateQty(item, -1)}
                      >
                        −
                      </button>
                      <span className="mono catalog-qty-value" aria-label={`Quantity ${item.quantity}`}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="btn-secondary catalog-qty-btn"
                        aria-label={`Increase quantity of ${item.title}`}
                        onClick={() => handleUpdateQty(item, 1)}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        className="btn-secondary catalog-qty-btn"
                        aria-label={`Remove ${item.title} from demo cart`}
                        onClick={() => handleRemoveItem(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="catalog-cart-subtotal">
                <span>Subtotal</span>
                <strong className="mono">{formatCurrency(cartSummary.subtotal)}</strong>
              </div>
            </>
          )}
        </article>
      </div>
    </section>
  );
}
