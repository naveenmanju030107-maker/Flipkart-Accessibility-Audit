import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createCapstoneItem,
  deleteCapstoneItem,
  fetchCapstoneItems,
  logoutDemoSession,
  updateCapstoneItem,
} from '../services/capstoneApi.js';

const EMPTY_FORM = {
  name: '',
  category: 'Testing Tools',
  price: '',
  description: '',
  inStock: true,
};

const formatPrice = (value) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
    Number.isFinite(Number(value)) ? Number(value) : 0
  );

export default function CapstonePanel({ session, onOpenAuth, onSessionCleared }) {
  const [items, setItems] = useState([]);
  const [storageKind, setStorageKind] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorKind, setErrorKind] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [liveNotice, setLiveNotice] = useState('');

  const nameInputRef = useRef(null);

  const loadItems = useCallback(async ({ signal } = {}) => {
    setIsLoading(true);
    setErrorMessage('');
    setErrorKind('');
    try {
      const data = await fetchCapstoneItems(
        { search, category: categoryFilter, sort: sortBy },
        { signal }
      );
      setItems(Array.isArray(data.items) ? data.items : []);
      setStorageKind(data.storage || 'postgres');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setItems([]);
      setErrorMessage(err?.message || 'Unable to load capstone items.');
      setErrorKind(err?.kind || 'network');
    } finally {
      setIsLoading(false);
    }
  }, [search, categoryFilter, sortBy]);

  useEffect(() => {
    const controller = new AbortController();
    loadItems({ signal: controller.signal });
    return () => controller.abort();
  }, [loadItems]);

  const handleSignOut = async () => {
    try {
      if (session?.token) await logoutDemoSession(session.token);
    } catch {
      // Always clear local session even if backend is waking/offline
    } finally {
      onSessionCleared();
      setEditingId(null);
      setFormValues(EMPTY_FORM);
      setLiveNotice('Signed out of demo reviewer session.');
    }
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setFormValues({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description || '',
      inStock: Boolean(item.inStock),
    });
    setFormError('');
    setPendingDeleteId(null);
    nameInputRef.current?.focus();
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormValues(EMPTY_FORM);
    setFormError('');
  };

  const handleSaveItem = async (event) => {
    event.preventDefault();
    setFormError('');

    if (!session?.token) {
      setFormError('Sign in first to create or edit capstone items.');
      return;
    }

    const trimmedName = formValues.name.trim();
    const trimmedCategory = formValues.category.trim();
    const priceNum = Number(formValues.price);

    if (trimmedName.length < 2) {
      setFormError('Item name must be at least 2 characters.');
      nameInputRef.current?.focus();
      return;
    }
    if (trimmedCategory.length < 2) {
      setFormError('Category must be at least 2 characters.');
      return;
    }
    if (formValues.price === '' || !Number.isFinite(priceNum) || priceNum < 0) {
      setFormError('Enter a valid non-negative price.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: trimmedName,
        category: trimmedCategory,
        price: priceNum,
        description: formValues.description.trim(),
        inStock: Boolean(formValues.inStock),
      };

      if (editingId !== null) {
        await updateCapstoneItem(editingId, payload, session.token);
        setLiveNotice(`Updated capstone item "${trimmedName}".`);
      } else {
        await createCapstoneItem(payload, session.token);
        setLiveNotice(`Created capstone item "${trimmedName}".`);
      }

      setEditingId(null);
      setFormValues(EMPTY_FORM);
      await loadItems();
    } catch (err) {
      if (err?.status === 401) {
        onSessionCleared();
        setFormError('Your session expired. Sign in again to continue.');
      } else {
        setFormError(err?.message || 'Unable to save item.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async (item) => {
    if (!session?.token) return;
    try {
      await deleteCapstoneItem(item.id, session.token);
      setPendingDeleteId(null);
      if (editingId === item.id) cancelEdit();
      setLiveNotice(`Deleted capstone item "${item.name}".`);
      await loadItems();
    } catch (err) {
      if (err?.status === 401) {
        onSessionCleared();
        setFormError('Your session expired. Sign in again to delete items.');
      } else {
        setFormError(err?.message || 'Unable to delete item.');
      }
    }
  };

  const uniqueCategories = ['all', ...new Set(items.map((item) => item.category).sort())];

  return (
    <section id="capstone-workspace" className="section" aria-labelledby="capstone-heading">
      <header className="section-header">
        <div className="catalog-heading-row">
          <div>
            <h2 id="capstone-heading" className="section-title">
              Capstone Full-Stack CRUD Workspace
            </h2>
            <p className="section-description">
              Authenticated create, read, update, and delete operations backed by Express REST endpoints (<code className="mono">/api/auth</code> &amp; <code className="mono">/api/items</code>) and Neon PostgreSQL (<code className="mono">DATABASE_URL</code>).
            </p>
          </div>
          <span className="status-badge badge-initial">
            {storageKind === 'postgres' ? 'Neon PostgreSQL' : 'Database-Backed API'}
          </span>
        </div>
      </header>

      <p className="callout-note catalog-disclaimer">
        <strong className="callout-title">Simulation &amp; Scope Notice:</strong> Authentication here is a simulated internship demo session stored in PostgreSQL <span className="mono">capstone_sessions</span> (not production IAM). Findings <span className="mono">F-001</span>–<span className="mono">F-005</span> remain read-only and unchanged.
      </p>

      {/* Session status bar */}
      <div className="card capstone-session-bar">
        <div className="capstone-session-info">
          {session ? (
            <>
              <span className="status-badge badge-passed">Signed In (Demo)</span>
              <span>
                <strong>{session.user.name}</strong>{' '}
                <span className="mono evidence-meta">({session.user.email})</span>
              </span>
            </>
          ) : (
            <>
              <span className="status-badge badge-pending">Read-Only Guest</span>
              <span className="evidence-meta">
                Start a demo reviewer session to create, edit, or delete capstone items.
              </span>
            </>
          )}
        </div>
        {session ? (
          <button type="button" className="btn-secondary" onClick={handleSignOut}>
            Sign out
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={onOpenAuth}>
            Sign in (demo)
          </button>
        )}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {liveNotice}
      </p>

      {errorMessage && (
        <div
          className="catalog-error-banner"
          role="status"
          aria-live="assertive"
          aria-atomic="true"
          aria-label="Capstone API error"
        >
          <div className="notice-text">
            <strong>
              {errorKind === 'unavailable'
                ? 'Database not configured (HTTP 503).'
                : 'Unable to reach capstone API.'}
            </strong>{' '}
            {errorMessage}
          </div>
          <button type="button" className="btn-secondary" onClick={() => loadItems()}>
            Retry
          </button>
        </div>
      )}

      <div className="capstone-grid">
        {/* Create / Edit Form */}
        <article className="card capstone-form-card" aria-labelledby="capstone-form-heading">
          <h3 id="capstone-form-heading" className="card-title">
            {editingId !== null ? `Edit Item #${editingId}` : 'Add Capstone Item'}
          </h3>

          {formError && (
            <p className="form-error capstone-form-error" role="status" aria-live="assertive">
              {formError}
            </p>
          )}

          <form
            className="accessible-form"
            aria-label={editingId !== null ? 'Edit capstone item form' : 'Create capstone item form'}
            onSubmit={handleSaveItem}
            noValidate
          >
            <fieldset className="form-fieldset" disabled={!session || isSaving}>
              <legend className="form-legend">Item details</legend>

              <div className="form-field">
                <label htmlFor="capstone-name" className="form-label">
                  Item name <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="capstone-name"
                  name="name"
                  type="text"
                  className="form-control"
                  required
                  minLength={2}
                  maxLength={120}
                  value={formValues.name}
                  onChange={(e) => setFormValues((p) => ({ ...p, name: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="capstone-category" className="form-label">
                  Category <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="capstone-category"
                  name="category"
                  type="text"
                  className="form-control"
                  required
                  minLength={2}
                  maxLength={60}
                  value={formValues.category}
                  onChange={(e) => setFormValues((p) => ({ ...p, category: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="capstone-price" className="form-label">
                  Price (USD) <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="capstone-price"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0"
                  max="1000000"
                  className="form-control"
                  required
                  value={formValues.price}
                  onChange={(e) => setFormValues((p) => ({ ...p, price: e.target.value }))}
                />
              </div>

              <div className="form-field">
                <label htmlFor="capstone-description" className="form-label">
                  Description (optional)
                </label>
                <textarea
                  id="capstone-description"
                  name="description"
                  rows={3}
                  maxLength={500}
                  className="form-control form-textarea"
                  value={formValues.description}
                  onChange={(e) => setFormValues((p) => ({ ...p, description: e.target.value }))}
                />
              </div>

              <label htmlFor="capstone-instock" className="capstone-checkbox-label">
                <input
                  id="capstone-instock"
                  name="inStock"
                  type="checkbox"
                  checked={formValues.inStock}
                  onChange={(e) => setFormValues((p) => ({ ...p, inStock: e.target.checked }))}
                />
                <span>Available in stock</span>
              </label>
            </fieldset>

            <div className="capstone-form-actions">
              {editingId !== null && (
                <button type="button" className="btn-secondary" onClick={cancelEdit}>
                  Cancel edit
                </button>
              )}
              <button
                type="submit"
                className="btn-primary"
                disabled={!session || isSaving}
              >
                {isSaving
                  ? 'Saving…'
                  : editingId !== null
                    ? 'Save changes'
                    : 'Create item'}
              </button>
            </div>
          </form>
        </article>

        {/* Item List & Filters */}
        <div className="capstone-list-column">
          <form
            className="card capstone-filter-bar"
            aria-label="Filter capstone items"
            onSubmit={(e) => e.preventDefault()}
            noValidate
          >
            <div className="form-field">
              <label htmlFor="capstone-search" className="form-label">
                Search items
              </label>
              <input
                id="capstone-search"
                type="search"
                className="form-control"
                maxLength={80}
                placeholder="Search name, category, description"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="capstone-filter-category" className="form-label">
                Category
              </label>
              <select
                id="capstone-filter-category"
                className="form-control"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                {uniqueCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="capstone-sort" className="form-label">
                Sort
              </label>
              <select
                id="capstone-sort"
                className="form-control"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="alpha-asc">Alphabetical: A to Z</option>
                <option value="alpha-desc">Alphabetical: Z to A</option>
              </select>
            </div>
          </form>

          {isLoading ? (
            <div className="card" aria-busy="true">
              <p className="evidence-meta">Loading capstone items from backend API…</p>
            </div>
          ) : errorMessage ? null : items.length === 0 ? (
            <div className="card empty-state" role="status">
              <h3 className="card-title">No capstone items found</h3>
              <p className="section-description">
                Adjust your filters or sign in to create a new item.
              </p>
            </div>
          ) : (
            <ul className="capstone-items-list" aria-label="Capstone database items">
              {items.map((item) => (
                <li key={item.id}>
                  <article className="card capstone-item-card" aria-labelledby={`capstone-item-${item.id}`}>
                    <div className="finding-header">
                      <div className="finding-title-group">
                        <span className="finding-id mono">#{item.id}</span>
                        <h3 id={`capstone-item-${item.id}`} className="finding-title">
                          {item.name}
                        </h3>
                      </div>
                      <span
                        className={`status-badge ${item.inStock ? 'badge-passed' : 'badge-pending'}`}
                      >
                        {item.inStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>

                    {item.description && <p className="finding-summary">{item.description}</p>}

                    <div className="capstone-item-footer">
                      <div className="capstone-item-meta">
                        <span className="status-badge badge-pending">{item.category}</span>
                        <strong className="mono">{formatPrice(item.price)}</strong>
                      </div>

                      {session && (
                        <div className="capstone-item-actions">
                          <button
                            type="button"
                            className="btn-secondary catalog-qty-btn"
                            onClick={() => startEdit(item)}
                          >
                            Edit
                          </button>
                          {pendingDeleteId === item.id ? (
                            <>
                              <button
                                type="button"
                                className="btn-danger catalog-qty-btn"
                                onClick={() => handleConfirmDelete(item)}
                              >
                                Confirm delete
                              </button>
                              <button
                                type="button"
                                className="btn-secondary catalog-qty-btn"
                                onClick={() => setPendingDeleteId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              className="btn-secondary catalog-qty-btn"
                              onClick={() => setPendingDeleteId(item.id)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
