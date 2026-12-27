import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let sharedPool = null;
let sharedPoolUrl = null;

/**
 * Normalizes and validates whether a PostgreSQL connection string is configured.
 */
export function isDatabaseConfigured(databaseUrl = process.env.DATABASE_URL) {
  return typeof databaseUrl === 'string' && databaseUrl.trim().length > 0;
}

/**
 * Returns a lazy singleton PostgreSQL Pool configured for Neon SSL connections.
 * Localhost connections disable mandatory SSL so local Postgres dev still works.
 */
export function getPool(databaseUrl = process.env.DATABASE_URL) {
  if (!isDatabaseConfigured(databaseUrl)) {
    return null;
  }

  const normalizedUrl = databaseUrl.trim();
  if (sharedPool && sharedPoolUrl === normalizedUrl) {
    return sharedPool;
  }

  let useSsl = true;
  try {
    const parsed = new URL(normalizedUrl);
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.searchParams.get('sslmode') === 'disable'
    ) {
      useSsl = false;
    }
  } catch {
    useSsl = true;
  }

  sharedPool = new Pool({
    connectionString: normalizedUrl,
    ssl: useSsl ? { rejectUnauthorized: false } : false,
    max: 5,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
  sharedPoolUrl = normalizedUrl;

  return sharedPool;
}

/**
 * Executes the idempotent Task 6 schema SQL against the configured pool.
 */
export async function applySchema(pool) {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(sql);
}

/**
 * Closes the shared pool gracefully during server shutdown.
 */
export async function closePool() {
  if (sharedPool) {
    const poolToClose = sharedPool;
    sharedPool = null;
    sharedPoolUrl = null;
    await poolToClose.end();
  }
}
