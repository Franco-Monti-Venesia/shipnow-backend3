import mongoose from 'mongoose';
import config from '../config/env.config.js';

const START_TIME = Date.now();

/**
 * GET /api/health
 * Devuelve estado general de la API.
 * No expone información sensible (URIs, secrets, paths internos).
 */
export const healthCheck = (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' }[dbState] ?? 'unknown';

  const uptimeSeconds = Math.floor((Date.now() - START_TIME) / 1000);

  const status = dbState === 1 ? 'ok' : 'degraded';
  const httpCode = status === 'ok' ? 200 : 503;

  res.status(httpCode).json({
    status,
    env: config.nodeEnv,
    uptime: `${uptimeSeconds}s`,
    timestamp: new Date().toISOString(),
    services: {
      database: dbStatus
    }
  });
};
