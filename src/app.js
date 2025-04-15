import express from 'express';
import cors from 'cors';

import usersRouter     from './routes/users.routes.js';
import ordersRouter    from './routes/orders.routes.js';
import deliveriesRouter from './routes/deliveries.routes.js';
import productsRouter  from './routes/products.routes.js';
import mocksRouter     from './routes/mocks.routes.js';
import logsRouter      from './routes/logs.routes.js';

import { errorHandler } from './middlewares/error.handler.js';
import logger from './config/logger.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log de cada request HTTP entrante
app.use((req, res, next) => {
  logger.http(`${req.method} ${req.path}`);
  next();
});

// Rutas
app.use('/api/users',      usersRouter);
app.use('/api/orders',     ordersRouter);
app.use('/api/deliveries', deliveriesRouter);
app.use('/api/products',   productsRouter);
app.use('/api/mocks',      mocksRouter);
app.use('/api/logs',       logsRouter);

// Ruta no encontrada (404)
app.use((req, res, next) => {
  logger.warning(`Ruta no encontrada: ${req.method} ${req.path}`);
  res.status(404).json({
    status:  'error',
    code:    'ROUTE_NOT_FOUND',
    message: `La ruta ${req.method} ${req.path} no existe.`,
    details: null
  });
});

// Middleware global de errores — siempre al final
app.use(errorHandler);

export default app;
