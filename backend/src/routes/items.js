import { Router } from 'express';
import { requireAuth, requireRepository } from '../middleware/authMiddleware.js';

const ALLOWED_SORTS = new Set(['newest', 'price-asc', 'price-desc', 'alpha-asc', 'alpha-desc']);

function validateItemPayload(body, { existing = null } = {}) {
  const rawName = body?.name !== undefined ? body.name : existing?.name;
  const rawCategory = body?.category !== undefined ? body.category : existing?.category;
  const rawPrice = body?.price !== undefined ? body.price : existing?.price;
  const rawDescription =
    body?.description !== undefined ? body.description : existing?.description ?? '';
  const rawInStock = body?.inStock !== undefined ? body.inStock : existing?.inStock ?? true;

  const name = typeof rawName === 'string' ? rawName.trim() : '';
  const category = typeof rawCategory === 'string' ? rawCategory.trim() : '';
  const description = typeof rawDescription === 'string' ? rawDescription.trim() : '';
  const price = Number(rawPrice);

  if (name.length < 2 || name.length > 120) {
    return { error: 'Item name must be between 2 and 120 characters.' };
  }
  if (category.length < 2 || category.length > 60) {
    return { error: 'Category must be between 2 and 60 characters.' };
  }
  if (!Number.isFinite(price) || price < 0 || price > 1000000) {
    return { error: 'Price must be a valid non-negative number up to 1,000,000.' };
  }
  if (description.length > 500) {
    return { error: 'Description must be 500 characters or fewer.' };
  }

  return {
    data: {
      name,
      category,
      price: Number(price.toFixed(2)),
      description,
      inStock: Boolean(rawInStock),
    },
  };
}

/**
 * Creates RESTful CRUD router for /api/items backed by Neon PostgreSQL repository.
 * Mutating endpoints (POST, PUT, DELETE) require a valid demo session token.
 */
export function createItemsRouter({ getRepository }) {
  const router = Router();
  router.use(requireRepository(getRepository));

  // GET /api/items
  router.get('/', async (req, res, next) => {
    try {
      const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 80) : '';
      const category =
        typeof req.query.category === 'string' ? req.query.category.slice(0, 60) : 'all';
      const requestedSort = typeof req.query.sort === 'string' ? req.query.sort : 'newest';
      const sort = ALLOWED_SORTS.has(requestedSort) ? requestedSort : 'newest';

      const items = await req.capstoneRepo.listItems({ search, category, sort });
      return res.status(200).json({
        storage: req.capstoneRepo.kind,
        count: items.length,
        items,
      });
    } catch (err) {
      return next(err);
    }
  });

  // GET /api/items/:id
  router.get('/:id', async (req, res, next) => {
    try {
      const item = await req.capstoneRepo.getItemById(req.params.id);
      if (!item) {
        return res.status(404).json({
          error: 'Not Found',
          message: `Capstone item "${req.params.id}" was not found.`,
        });
      }
      return res.status(200).json(item);
    } catch (err) {
      return next(err);
    }
  });

  // POST /api/items (auth required)
  router.post('/', requireAuth, async (req, res, next) => {
    try {
      const { data, error } = validateItemPayload(req.body);
      if (error) {
        return res.status(400).json({ error: 'Bad Request', message: error });
      }

      const created = await req.capstoneRepo.createItem({
        ...data,
        createdBy: req.sessionUser.email,
      });
      return res.status(201).json(created);
    } catch (err) {
      return next(err);
    }
  });

  // PUT /api/items/:id (auth required)
  router.put('/:id', requireAuth, async (req, res, next) => {
    try {
      const existing = await req.capstoneRepo.getItemById(req.params.id);
      if (!existing) {
        return res.status(404).json({
          error: 'Not Found',
          message: `Capstone item "${req.params.id}" was not found.`,
        });
      }

      const { data, error } = validateItemPayload(req.body, { existing });
      if (error) {
        return res.status(400).json({ error: 'Bad Request', message: error });
      }

      const updated = await req.capstoneRepo.updateItem(existing.id, data);
      return res.status(200).json(updated);
    } catch (err) {
      return next(err);
    }
  });

  // DELETE /api/items/:id (auth required)
  router.delete('/:id', requireAuth, async (req, res, next) => {
    try {
      const deleted = await req.capstoneRepo.deleteItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({
          error: 'Not Found',
          message: `Capstone item "${req.params.id}" was not found.`,
        });
      }
      return res.status(200).json({
        status: 'deleted',
        id: Number.parseInt(req.params.id, 10),
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
