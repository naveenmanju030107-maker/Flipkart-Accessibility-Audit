import { env } from '../config/env.js';
import { applySchema, closePool, getPool, isDatabaseConfigured } from './pool.js';

export const SEED_CAPSTONE_ITEMS = [
  {
    name: 'Keyboard Navigation Checklist Kit',
    category: 'Testing Tools',
    price: 19.0,
    description: 'Reference cards covering Tab order, focus indicators, and Escape handling for QA reviews.',
    inStock: true,
    createdBy: 'seed@demo.local',
  },
  {
    name: 'Contrast Ratio Pocket Guide',
    category: 'Reference',
    price: 14.5,
    description: 'Quick-lookup WCAG 2.2 AA/AAA luminance contrast chart for normal, large, and UI text.',
    inStock: true,
    createdBy: 'seed@demo.local',
  },
  {
    name: 'Screen Reader Script Pack',
    category: 'Testing Tools',
    price: 29.99,
    description: 'Structured test scripts for Windows Narrator, NVDA, and VoiceOver manual smoke tests.',
    inStock: true,
    createdBy: 'seed@demo.local',
  },
  {
    name: 'Responsive Reflow Test Stand',
    category: 'Hardware',
    price: 42.0,
    description: 'Multi-angle stand for verifying 320px, 768px, 1024px, and 1440px responsive breakpoints.',
    inStock: false,
    createdBy: 'seed@demo.local',
  },
];

/**
 * Idempotently inserts initial demo items when capstone_items is empty.
 */
export async function seedDemoItems(pool) {
  const countRes = await pool.query('SELECT COUNT(*)::int AS count FROM capstone_items');
  if (countRes.rows[0].count > 0) {
    return 0;
  }

  for (const item of SEED_CAPSTONE_ITEMS) {
    await pool.query(
      `INSERT INTO capstone_items (name, category, price, description, in_stock, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [item.name, item.category, item.price, item.description, item.inStock, item.createdBy]
    );
  }

  return SEED_CAPSTONE_ITEMS.length;
}

// Run directly via: npm run db:init
const isDirectExecution =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/src/db/seed.js');

if (isDirectExecution) {
  if (!isDatabaseConfigured(env.databaseUrl)) {
    console.error('DATABASE_URL is not configured. Set it in backend/.env or environment variables.');
    process.exit(1);
  }

  const pool = getPool(env.databaseUrl);
  try {
    await applySchema(pool);
    const inserted = await seedDemoItems(pool);
    console.log(`Database schema ready. Seeded ${inserted} initial capstone item(s).`);
  } catch (err) {
    console.error('Failed to initialize Neon PostgreSQL database:', err.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}
