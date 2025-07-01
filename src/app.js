import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.config.js';
import logger from './config/logger.js';
import config from './config/env.config.js';

import usersRouter      from './routes/users.routes.js';
import ordersRouter     from './routes/orders.routes.js';
import deliveriesRouter from './routes/deliveries.routes.js';
import productsRouter   from './routes/products.routes.js';
import mocksRouter      from './routes/mocks.routes.js';
import logsRouter       from './routes/logs.routes.js';
import uploadRouter     from './routes/upload.routes.js';
import healthRouter     from './routes/health.routes.js';

import { errorHandler } from './middlewares/error.handler.js';

import './docs/health.docs.js';
import './docs/users.docs.js';
import './docs/orders.docs.js';
import './docs/deliveries.docs.js';
import './docs/mocks-logger.docs.js';
import './docs/upload.docs.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// HTTP request logging (solo en no-producción)
app.use((req, res, next) => {
  if (!config.isProduction) logger.http(`${req.method} ${req.path}`);
  next();
});

// ── Health check (siempre disponible, sin auth) ──────────────────────────────
app.use('/api/health', healthRouter);

// ── Swagger (todos los entornos; criterio documentado en README) ──────────────
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { background-color: #0f0f0f; }',
  customSiteTitle: 'ShipNow API Docs'
}));
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));

// ── Rutas principales ────────────────────────────────────────────────────────
app.use('/api/users',       usersRouter);
app.use('/api/orders',      ordersRouter);
app.use('/api/deliveries',  deliveriesRouter);
app.use('/api/products',    productsRouter);
app.use('/api',             uploadRouter);

// ── Endpoints internos: mocks y logs solo fuera de producción ────────────────
// Criterio: herramientas de desarrollo/testing. En producción son un riesgo
// innecesario de exposición de datos internos → se deshabilitan automáticamente.
if (!config.isProduction) {
  app.use('/api/mocks', mocksRouter);
  app.use('/api/logs',  logsRouter);
  logger.info('Endpoints internos habilitados (mocks, logs): entorno no-productivo');
} else {
  logger.info('Endpoints internos deshabilitados: entorno de producción');
}

// ── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  logger.warning(`Ruta no encontrada: ${req.method} ${req.path}`);
  res.status(404).json({
    status: 'error',
    code: 'ROUTE_NOT_FOUND',
    message: `La ruta ${req.method} ${req.path} no existe.`,
    details: null
  });
});

app.use(errorHandler);

export default app;
