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
import uploadRouter     from './routes/upload.routes.js';

import { errorHandler } from './middlewares/error.handler.js';

import './docs/users.docs.js';
import './docs/orders.docs.js';
import './docs/deliveries.docs.js';
import './docs/mocks-logger.docs.js';
import './docs/upload.docs.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => { logger.http(`${req.method} ${req.path}`); next(); });

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customCss: '.swagger-ui .topbar { background-color: #0f0f0f; }',
  customSiteTitle: 'ShipNow API Docs'
}));
app.get('/api/docs.json', (req, res) => res.json(swaggerSpec));

app.use('/api/users',       usersRouter);
app.use('/api/orders',      ordersRouter);
app.use('/api/deliveries',  deliveriesRouter);
app.use('/api/products',    productsRouter);
app.use('/api/mocks',       mocksRouter);
app.use('/api/logs',        logsRouter);
app.use('/api',             uploadRouter);

app.use((req, res) => {
  logger.warning(`Ruta no encontrada: ${req.method} ${req.path}`);
  res.status(404).json({ status: 'error', code: 'ROUTE_NOT_FOUND', message: `La ruta ${req.method} ${req.path} no existe.`, details: null });
});

app.use(errorHandler);

export default app;
