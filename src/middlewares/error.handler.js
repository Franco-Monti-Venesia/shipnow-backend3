import { AppError } from '../errors/app.error.js';
import logger from '../config/logger.js';

export const errorHandler = (err, req, res, next) => {
  if (err instanceof AppError) {
    logger.warning(`[${req.method} ${req.path}] ${err.code}: ${err.message}`);
    return res.status(err.status).json({ status: 'error', code: err.code, message: err.message, details: err.extraDetails || null });
  }
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
    logger.warning(`[${req.method} ${req.path}] ValidationError: ${err.message}`);
    return res.status(400).json({ status: 'error', code: 'VALIDATION_ERROR', message: 'Error de validación en los datos enviados.', details });
  }
  if (err.name === 'CastError') {
    logger.warning(`[${req.method} ${req.path}] CastError: '${err.value}' en campo '${err.path}'`);
    return res.status(400).json({ status: 'error', code: 'INVALID_ID', message: `El valor '${err.value}' no es un ID válido.`, details: { field: err.path } });
  }
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'campo';
    logger.warning(`[${req.method} ${req.path}] DuplicateKey: '${field}'`);
    return res.status(409).json({ status: 'error', code: 'DUPLICATE_KEY', message: `Ya existe un registro con ese valor en el campo '${field}'.`, details: { field, value: err.keyValue?.[field] } });
  }
  logger.error(`[${req.method} ${req.path}] Error inesperado: ${err.message}`, { stack: err.stack });
  return res.status(500).json({ status: 'error', code: 'INTERNAL_ERROR', message: 'Error interno del servidor.', details: process.env.NODE_ENV === 'development' ? { stack: err.message } : null });
};
