import logger from '../config/logger.js';

/**
 * GET /api/logs/test
 * Endpoint de prueba del logger.
 * Dispara un log en cada nivel para verificar que el sistema funciona correctamente.
 * No representa funcionalidad real del negocio — es una herramienta interna de validación.
 */
export const testLogger = (req, res) => {
  logger.debug  ('🔍 [TEST] Nivel debug   — detalle de desarrollo');
  logger.http   ('🌐 [TEST] Nivel http    — request/response HTTP');
  logger.info   ('✅ [TEST] Nivel info    — evento normal del sistema');
  logger.warning('⚠️  [TEST] Nivel warning — situación a revisar');
  logger.error  ('❌ [TEST] Nivel error   — error que se guarda en archivo');
  logger.fatal  ('💀 [TEST] Nivel fatal   — falla crítica del sistema');

  res.json({
    status:  'success',
    message: 'Logs de prueba generados en todos los niveles',
    niveles: ['debug', 'http', 'info', 'warning', 'error', 'fatal'],
    archivos: {
      errores:   'logs/error-YYYY-MM-DD.log    (niveles: error, fatal)',
      combinado: 'logs/combined-YYYY-MM-DD.log (niveles: info, warning, error, fatal)'
    },
    nota: 'Revisá la consola y la carpeta /logs para ver los registros'
  });
};
