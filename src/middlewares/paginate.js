import config from '../config/env.config.js';

/**
 * Middleware de paginación.
 * Lee ?page=1&limit=20 de la query, valida y normaliza los valores,
 * y los adjunta en req.pagination para uso en controllers/repositories.
 *
 * Límites:
 *   - page mínimo: 1
 *   - limit mínimo: 1
 *   - limit máximo: config.maxPageSize (default 100)
 *   - limit por defecto: config.defaultPageSize (default 20)
 */
export const paginate = (req, res, next) => {
  const rawPage  = parseInt(req.query.page,  10);
  const rawLimit = parseInt(req.query.limit, 10);

  const page  = (!isNaN(rawPage)  && rawPage  >= 1) ? rawPage  : 1;
  const limit = (!isNaN(rawLimit) && rawLimit >= 1)
    ? Math.min(rawLimit, config.maxPageSize)
    : config.defaultPageSize;

  const skip = (page - 1) * limit;

  req.pagination = { page, limit, skip };
  next();
};
