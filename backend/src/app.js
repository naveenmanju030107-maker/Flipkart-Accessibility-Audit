import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import healthRouter from './routes/health.js';
import auditRouter from './routes/audit.js';
import { createAuthRouter } from './routes/auth.js';
import { createItemsRouter } from './routes/items.js';
import { getPool, isDatabaseConfigured } from './db/pool.js';
import { createPostgresCapstoneRepository } from './data/capstoneRepository.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp({
  corsOrigins = env.corsOrigins,
  databaseUrl = env.databaseUrl,
  sessionTtlHours = env.sessionTtlHours,
  capstoneRepository,
} = {}) {
  const app = express();

  let defaultRepo = null;
  const resolveCapstoneRepository = () => {
    if (capstoneRepository !== undefined) return capstoneRepository;
    if (!isDatabaseConfigured(databaseUrl)) return null;
    if (!defaultRepo) {
      const pool = getPool(databaseUrl);
      if (!pool) return null;
      defaultRepo = createPostgresCapstoneRepository(pool);
    }
    return defaultRepo;
  };

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        // Allow requests with no origin (curl, health checks, automated tests)
        if (!origin || corsOrigins.includes(origin) || corsOrigins.includes('*')) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/', (req, res) => {
    res.status(200).json({
      service: 'Flipkart Accessibility Audit API',
      endpoints: {
        health: '/api/health',
        auditOverview: '/api/audit',
        findings: '/api/audit/findings',
        findingById: '/api/audit/findings/:id',
        authLogin: '/api/auth/login',
        authMe: '/api/auth/me',
        authLogout: '/api/auth/logout',
        capstoneItems: '/api/items',
      },
    });
  });

  app.use('/api/health', healthRouter);
  app.use('/api/audit', auditRouter);
  app.use(
    '/api/auth',
    createAuthRouter({ getRepository: resolveCapstoneRepository, sessionTtlHours })
  );
  app.use('/api/items', createItemsRouter({ getRepository: resolveCapstoneRepository }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
