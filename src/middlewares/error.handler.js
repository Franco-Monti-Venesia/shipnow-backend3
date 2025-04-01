import { AppError } from '../errors/app.error.js';

/**
 * Middleware global de errores.
 * Es el ÚNICO punto de la API que construye respuestas de error HTTP.
 * Todos los controllers deben llamar next(error) en lugar de res.status().json().
 *
 * Formato de respuesta uniforme:
 * {
 *   "status": "error",
 *   "code": "ERROR_CODE",
 *   "message": "Descripción legible del error",
 *   "details": null | { ... }   ← info adicional opcional
 * }
 */
export const errorHandler = (err, req, res, next) => {
  // Si es un AppError del dominio, usar sus propiedades
  if (err instanceof AppError) {
    return res.status(err.status).json({
      status:  'error',
      code:    err.code,
      message: err.message,
      details: err.extraDetails || null
    });
  }

  // Error de validación de Mongoose (ej: campo requerido faltante)
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map(e => ({
      field:   e.path,
      message: e.message
    }));
    return res.status(400).json({
      status:  'error',
      code:    'VALIDATION_ERROR',
      message: 'Error de validación en los datos enviados.',
      details
    });
  }

  // Error de cast de Mongoose (ej: ObjectId inválido)
  if (err.name === 'CastError') {
    return res.status(400).json({
      status:  'error',
      code:    'INVALID_ID',
      message: `El valor '${err.value}' no es un ID válido.`,
      details: { field: err.path }
    });
  }

  // Error de duplicado de MongoDB (código 11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'campo';
    return res.status(409).json({
      status:  'error',
      code:    'DUPLICATE_KEY',
      message: `Ya existe un registro con ese valor en el campo '${field}'.`,
      details: { field, value: err.keyValue?.[field] }
    });
  }

  // Error genérico no controlado — no exponer el stack en producción
  console.error('❌ Error no controlado:', err);
  return res.status(500).json({
    status:  'error',
    code:    'INTERNAL_ERROR',
    message: 'Error interno del servidor.',
    details: process.env.NODE_ENV === 'development' ? { stack: err.message } : null
  });
};
