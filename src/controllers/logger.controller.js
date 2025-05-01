import logger from '../config/logger.js';
export const testLogger = (req, res) => {
  logger.debug  ('🔍 [TEST] Nivel debug   — detalle de desarrollo');
  logger.http   ('🌐 [TEST] Nivel http    — request/response HTTP');
  logger.info   ('✅ [TEST] Nivel info    — evento normal del sistema');
  logger.warning('⚠️  [TEST] Nivel warning — situación a revisar');
  logger.error  ('❌ [TEST] Nivel error   — se guarda en archivo');
  logger.fatal  ('💀 [TEST] Nivel fatal   — falla crítica');
  res.json({ status: 'success', message: 'Logs de prueba generados en todos los niveles', niveles: ['debug','http','info','warning','error','fatal'], archivos: { errores: 'logs/error-YYYY-MM-DD.log', combinado: 'logs/combined-YYYY-MM-DD.log' }, nota: 'Revisá la consola y la carpeta /logs' });
};
