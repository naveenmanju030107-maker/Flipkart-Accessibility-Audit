import dotenv from 'dotenv';

dotenv.config();

const parsePort = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0 || parsed > 65535) {
    return fallback;
  }
  return parsed;
};

const parseOrigins = (value) => {
  if (!value || !value.trim()) {
    return ['http://localhost:5173'];
  }
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parsePort(process.env.PORT, 5000),
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN),
  databaseUrl: (process.env.DATABASE_URL || '').trim(),
  sessionTtlHours: parsePort(process.env.SESSION_TTL_HOURS, 24),
};
