import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`Flipkart Accessibility Audit API listening on http://localhost:${env.port}`);
  console.log(`Environment: ${env.nodeEnv}`);
  console.log(`Allowed CORS origins: ${env.corsOrigins.join(', ')}`);
});

const shutdown = (signal) => {
  console.log(`\nReceived ${signal}. Closing HTTP server...`);
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
