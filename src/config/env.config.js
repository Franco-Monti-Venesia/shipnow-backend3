import dotenv from 'dotenv';
dotenv.config();

// ── Variables requeridas según entorno ───────────────────────────────────────
const REQUIRED_VARS = ['MONGODB_URI', 'PORT', 'NODE_ENV'];

const missing = REQUIRED_VARS.filter((v) => !process.env[v]);
if (missing.length > 0) {
  console.error('');
  console.error('❌  ShipNow no puede iniciar: faltan variables de entorno críticas.');
  console.error(`    Variables faltantes: ${missing.join(', ')}`);
  console.error('    Revisá tu archivo .env o la configuración del entorno.');
  console.error('');
  process.exit(1);
}

const VALID_ENVS   = ['development', 'test', 'production'];
const VALID_LEVELS = ['fatal', 'error', 'warning', 'info', 'http', 'debug'];

const nodeEnv  = process.env.NODE_ENV;
const logLevel = process.env.LOG_LEVEL;

if (!VALID_ENVS.includes(nodeEnv)) {
  console.error(`❌  NODE_ENV inválido: '${nodeEnv}'. Valores permitidos: ${VALID_ENVS.join(', ')}`);
  process.exit(1);
}

if (logLevel && !VALID_LEVELS.includes(logLevel)) {
  console.error(`❌  LOG_LEVEL inválido: '${logLevel}'. Valores permitidos: ${VALID_LEVELS.join(', ')}`);
  process.exit(1);
}

// ── Objeto de configuración centralizado ────────────────────────────────────
const config = {
  port:        parseInt(process.env.PORT, 10) || 3000,
  mongodbUri:  process.env.MONGODB_URI,
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isDevelopment: nodeEnv === 'development',
  isTest:        nodeEnv === 'test',

  // Logging
  logLevel: logLevel || (nodeEnv === 'production' ? 'info' : 'debug'),

  // Paginación
  defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE, 10) || 20,
  maxPageSize:     parseInt(process.env.MAX_PAGE_SIZE, 10)     || 100,

  // JWT (preparado para módulos futuros)
  jwtSecret: process.env.JWT_SECRET || null,

  // Servicios externos
  externalServiceUrl: process.env.EXTERNAL_SERVICE_URL || null,
};

export default config;
