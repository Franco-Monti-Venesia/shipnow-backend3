import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.config.js';
import logger from './config/logger.js';

import usersRouter      from './routes/users.routes.js';
import ordersRouter     from './routes/orders.routes.js';
import deliveriesRouter from './routes/deliveries.routes.js';
import productsRouter   from './routes/products.routes.js';
import mocksRouter      from './routes/mocks.routes.js';
import logsRouter       from './routes/logs.routes.js';

import { errorHandler } from './middlewares/error.handler.js';

// Import docs so JSDoc annotations are picked up
import './docs/users.docs.js';
import './docs/orders.docs.js';
import './docs/deliveries.docs.js';
import './docs/mocks-logger.docs.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log de cada request
app.use((req, res, next) => { logger.http(`${req.method} ${req.path}`); next(); });

// Swagger UI — separado de la lógica de rutas
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { background-color: #0f0f0f; }',
  customSiteTitle: 'ShipNow API Docs'
}));

// Exponer el JSON del spec
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));

// Rutas
app.use('/api/users',       usersRouter);
app.use('/api/orders',      ordersRouter);
app.use('/api/deliveries',  deliveriesRouter);
app.use('/api/products',    productsRouter);
app.use('/api/mocks',       mocksRouter);
app.use('/api/logs',        logsRouter);

// 404
app.use((req, res) => {
  logger.warning(`Ruta no encontrada: ${req.method} ${req.path}`);
  res.status(404).json({ status: 'error', code: 'ROUTE_NOT_FOUND', message: `La ruta ${req.method} ${req.path} no existe.`, details: null });
});

// Middleware global de errores — siempre al final
app.use(errorHandler);

export default app;
