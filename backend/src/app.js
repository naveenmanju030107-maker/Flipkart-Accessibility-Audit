import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import healthRouter from './routes/health.js';
import auditRouter from './routes/audit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp({ corsOrigins = env.corsOrigins } = {}) {
  const app = express();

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
      methods: ['GET'],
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
      },
    });
  });

  app.use('/api/health', healthRouter);
  app.use('/api/audit', auditRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
