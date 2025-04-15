import { AppError } from '../errors/app.error.js';
import logger from '../config/logger.js';

/**
 * Middleware global de errores.
 * Es el ÚNICO punto que construye respuestas de error HTTP.
 * También registra cada error con el nivel de log apropiado.
 *
 * Formato de respuesta uniforme:
 * {
 *   "status": "error",
 *   "code": "ERROR_CODE",
 *   "message": "Descripción legible del error",
 *   "details": null | { ... }
 * }
 */
export const errorHandler = (err, req, res, next) => {

  // ── AppError del dominio ──────────────────────────────────────────────────
  if (err instanceof AppError) {
    // Errores de negocio esperados → warning
    logger.warning(`[${req.method} ${req.path}] ${err.code}: ${err.message}`);
    return res.status(err.status).json({
      status:  'error',
      code:    err.code,
      message: err.message,
      details: err.extraDetails || null
    });
  }

  // ── Error de validación de Mongoose ──────────────────────────────────────
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(e => ({ field: e.path, message: e.message }));
    logger.warning(`[${req.method} ${req.path}] ValidationError: ${err.message}`);
    return res.status(400).json({
      status:  'error',
      code:    'VALIDATION_ERROR',
      message: 'Error de validación en los datos enviados.',
      details
    });
  }

  // ── CastError de Mongoose (ObjectId inválido) ─────────────────────────────
  if (err.name === 'CastError') {
    logger.warning(`[${req.method} ${req.path}] CastError: valor inválido '${err.value}' en campo '${err.path}'`);
    return res.status(400).json({
      status:  'error',
      code:    'INVALID_ID',
      message: `El valor '${err.value}' no es un ID válido.`,
      details: { field: err.path }
    });
  }

  // ── Duplicado MongoDB (código 11000) ──────────────────────────────────────
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'campo';
    logger.warning(`[${req.method} ${req.path}] DuplicateKey: campo '${field}' con valor '${err.keyValue?.[field]}'`);
    return res.status(409).json({
      status:  'error',
      code:    'DUPLICATE_KEY',
      message: `Ya existe un registro con ese valor en el campo '${field}'.`,
      details: { field, value: err.keyValue?.[field] }
    });
  }

  // ── Error inesperado del servidor → error (va a archivo) ─────────────────
  logger.error(`[${req.method} ${req.path}] Error inesperado: ${err.message}`, { stack: err.stack });
  return res.status(500).json({
    status:  'error',
    code:    'INTERNAL_ERROR',
    message: 'Error interno del servidor.',
    details: process.env.NODE_ENV === 'development' ? { stack: err.message } : null
  });
};
