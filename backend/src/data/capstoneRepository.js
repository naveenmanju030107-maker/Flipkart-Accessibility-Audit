/**
 * Task 6 Capstone Repository Layer
 *
 * Production uses Neon PostgreSQL via parameterized pg queries (DATABASE_URL).
 * Offline unit tests inject createInMemoryCapstoneRepository() explicitly.
 */

import { SEED_CAPSTONE_ITEMS } from '../db/seed.js';

const mapItemRow = (row) => ({
  id: Number(row.id),
  name: row.name,
  category: row.category,
  price: Number(row.price),
  description: row.description || '',
  inStock: Boolean(row.in_stock),
  createdBy: row.created_by,
  createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
});

const mapSessionRow = (row) => ({
  token: row.token,
  user: {
    email: row.user_email,
    name: row.user_name,
    role: row.user_role,
  },
  createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  expiresAt: row.expires_at instanceof Date ? row.expires_at.toISOString() : String(row.expires_at),
});

function sortItems(items, sort = 'newest') {
  const list = [...items];
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name));
    case 'alpha-asc':
      return list.sort((a, b) => a.name.localeCompare(b.name));
    case 'alpha-desc':
      return list.sort((a, b) => b.name.localeCompare(a.name));
    default:
      return list.sort((a, b) => b.id - a.id);
  }
}

/**
 * PostgreSQL-backed repository for Neon / Postgres production & preview deployments.
 */
export function createPostgresCapstoneRepository(pool) {
  return {
    kind: 'postgres',

    async listItems({ search = '', category = 'all', sort = 'newest' } = {}) {
      const clauses = [];
      const params = [];

      const normalizedCategory = String(category || 'all').trim().toLowerCase();
      if (normalizedCategory && normalizedCategory !== 'all') {
        params.push(normalizedCategory);
        clauses.push(`LOWER(category) = $${params.length}`);
      }

      const normalizedSearch = String(search || '').trim();
      if (normalizedSearch) {
        params.push(`%${normalizedSearch}%`);
        clauses.push(
          `(name ILIKE $${params.length} OR category ILIKE $${params.length} OR description ILIKE $${params.length})`
        );
      }

      const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
      let orderSql = 'ORDER BY id DESC';
      if (sort === 'price-asc') orderSql = 'ORDER BY price ASC, name ASC';
      else if (sort === 'price-desc') orderSql = 'ORDER BY price DESC, name ASC';
      else if (sort === 'alpha-asc') orderSql = 'ORDER BY name ASC';
      else if (sort === 'alpha-desc') orderSql = 'ORDER BY name DESC';

      const result = await pool.query(
        `SELECT id, name, category, price, description, in_stock, created_by, created_at, updated_at
         FROM capstone_items ${whereSql} ${orderSql}`,
        params
      );
      return result.rows.map(mapItemRow);
    },

    async getItemById(id) {
      const numericId = Number.parseInt(id, 10);
      if (!Number.isInteger(numericId) || numericId <= 0) return null;

      const result = await pool.query(
        `SELECT id, name, category, price, description, in_stock, created_by, created_at, updated_at
         FROM capstone_items WHERE id = $1`,
        [numericId]
      );
      return result.rows[0] ? mapItemRow(result.rows[0]) : null;
    },

    async createItem({ name, category, price, description = '', inStock = true, createdBy }) {
      const result = await pool.query(
        `INSERT INTO capstone_items (name, category, price, description, in_stock, created_by)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, name, category, price, description, in_stock, created_by, created_at, updated_at`,
        [name, category, price, description, Boolean(inStock), createdBy]
      );
      return mapItemRow(result.rows[0]);
    },

    async updateItem(id, { name, category, price, description, inStock }) {
      const numericId = Number.parseInt(id, 10);
      if (!Number.isInteger(numericId) || numericId <= 0) return null;

      const result = await pool.query(
        `UPDATE capstone_items
         SET name = $1,
             category = $2,
             price = $3,
             description = $4,
             in_stock = $5,
             updated_at = NOW()
         WHERE id = $6
         RETURNING id, name, category, price, description, in_stock, created_by, created_at, updated_at`,
        [name, category, price, description, Boolean(inStock), numericId]
      );
      return result.rows[0] ? mapItemRow(result.rows[0]) : null;
    },

    async deleteItem(id) {
      const numericId = Number.parseInt(id, 10);
      if (!Number.isInteger(numericId) || numericId <= 0) return false;

      const result = await pool.query('DELETE FROM capstone_items WHERE id = $1', [numericId]);
      return result.rowCount > 0;
    },

    async createSession({ token, user, expiresAt }) {
      const result = await pool.query(
        `INSERT INTO capstone_sessions (token, user_email, user_name, user_role, expires_at)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING token, user_email, user_name, user_role, created_at, expires_at`,
        [token, user.email, user.name, user.role, expiresAt]
      );
      return mapSessionRow(result.rows[0]);
    },

    async getSession(token) {
      if (!token) return null;
      const result = await pool.query(
        `SELECT token, user_email, user_name, user_role, created_at, expires_at
         FROM capstone_sessions
         WHERE token = $1 AND expires_at > NOW()`,
        [token]
      );
      return result.rows[0] ? mapSessionRow(result.rows[0]) : null;
    },

    async deleteSession(token) {
      if (!token) return false;
      const result = await pool.query('DELETE FROM capstone_sessions WHERE token = $1', [token]);
      return result.rowCount > 0;
    },
  };
}

/**
 * Explicit in-memory repository double used ONLY by offline automated tests.
 * Never wired automatically as the production/Render store.
 */
export function createInMemoryCapstoneRepository({ seed = true } = {}) {
  const now = () => new Date().toISOString();
  let nextId = 1;
  const items = seed
    ? SEED_CAPSTONE_ITEMS.map((item) => ({
        id: nextId++,
        ...item,
        createdAt: now(),
        updatedAt: now(),
      }))
    : [];
  const sessions = new Map();

  return {
    kind: 'in-memory-test-double',

    async listItems({ search = '', category = 'all', sort = 'newest' } = {}) {
      const normalizedCategory = String(category || 'all').trim().toLowerCase();
      const normalizedSearch = String(search || '').trim().toLowerCase();

      const filtered = items.filter((item) => {
        if (
          normalizedCategory &&
          normalizedCategory !== 'all' &&
          item.category.toLowerCase() !== normalizedCategory
        ) {
          return false;
        }
        if (!normalizedSearch) return true;
        return [item.name, item.category, item.description]
          .join(' ')
          .toLowerCase()
          .includes(normalizedSearch);
      });

      return sortItems(filtered, sort).map((item) => ({ ...item }));
    },

    async getItemById(id) {
      const numericId = Number.parseInt(id, 10);
      const found = items.find((item) => item.id === numericId);
      return found ? { ...found } : null;
    },

    async createItem({ name, category, price, description = '', inStock = true, createdBy }) {
      const record = {
        id: nextId++,
        name,
        category,
        price: Number(price),
        description,
        inStock: Boolean(inStock),
        createdBy,
        createdAt: now(),
        updatedAt: now(),
      };
      items.push(record);
      return { ...record };
    },

    async updateItem(id, { name, category, price, description, inStock }) {
      const numericId = Number.parseInt(id, 10);
      const index = items.findIndex((item) => item.id === numericId);
      if (index === -1) return null;

      items[index] = {
        ...items[index],
        name,
        category,
        price: Number(price),
        description,
        inStock: Boolean(inStock),
        updatedAt: now(),
      };
      return { ...items[index] };
    },

    async deleteItem(id) {
      const numericId = Number.parseInt(id, 10);
      const index = items.findIndex((item) => item.id === numericId);
      if (index === -1) return false;
      items.splice(index, 1);
      return true;
    },

    async createSession({ token, user, expiresAt }) {
      const session = {
        token,
        user: { ...user },
        createdAt: now(),
        expiresAt: expiresAt instanceof Date ? expiresAt.toISOString() : String(expiresAt),
      };
      sessions.set(token, session);
      return { ...session, user: { ...session.user } };
    },

    async getSession(token) {
      if (!token) return null;
      const session = sessions.get(token);
      if (!session) return null;
      if (new Date(session.expiresAt).getTime() <= Date.now()) {
        sessions.delete(token);
        return null;
      }
      return { ...session, user: { ...session.user } };
    },

    async deleteSession(token) {
      return sessions.delete(token);
    },
  };
}
