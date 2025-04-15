import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const LOGS_DIR   = path.join(__dirname, '../../logs');

// ── Niveles personalizados ────────────────────────────────────────────────────
// De menor a mayor severidad: debug < http < info < warning < error < fatal
const CUSTOM_LEVELS = {
  levels: {
    fatal:   0,
    error:   1,
    warning: 2,
    info:    3,
    http:    4,
    debug:   5
  },
  colors: {
    fatal:   'red bold',
    error:   'red',
    warning: 'yellow',
    info:    'green',
    http:    'cyan',
    debug:   'magenta'
  }
};

winston.addColors(CUSTOM_LEVELS.colors);

// ── Formato compartido ────────────────────────────────────────────────────────
const sharedFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    const base = `${timestamp} [${level.padEnd(7)}] ${message}`;
    return stack ? `${base}\n${stack}` : base;
  })
);

const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  sharedFormat
);

// ── Nivel según entorno ───────────────────────────────────────────────────────
const isDev   = (process.env.NODE_ENV || 'development') === 'development';
const consoleLevel = isDev ? 'debug' : 'info';
const fileLevel    = 'error'; // solo error y fatal van a archivo

// ── Transports ────────────────────────────────────────────────────────────────

// Consola — muestra todos los niveles en dev, solo info+ en prod
const consoleTransport = new winston.transports.Console({
  level: consoleLevel,
  format: consoleFormat
});

// Archivo de errores con rotación diaria
// Solo guarda niveles error y fatal
const errorFileTransport = new DailyRotateFile({
  level: fileLevel,
  dirname: LOGS_DIR,
  filename: 'error-%DATE%.log',
  datePattern: 'YYYY-MM-DD',
  maxFiles: '14d',       // conserva logs de los últimos 14 días
  maxSize: '10m',        // rota si el archivo supera 10 MB
  zippedArchive: true,   // comprime los archivos viejos
  format: sharedFormat
});

// Archivo combinado con todos los niveles (opcional, útil en prod)
const combinedFileTransport = new DailyRotateFile({
  level: 'info',
  dirname: LOGS_DIR,
  filename: 'combined-%DATE%.log',
  datePattern: 'YYYY-MM-DD',
  maxFiles: '7d',
  maxSize: '20m',
  zippedArchive: true,
  format: sharedFormat
});

// ── Instancia del logger ──────────────────────────────────────────────────────
const logger = winston.createLogger({
  levels: CUSTOM_LEVELS.levels,
  transports: [
    consoleTransport,
    errorFileTransport,
    combinedFileTransport
  ],
  // Captura excepciones y rechazos no manejados
  exceptionHandlers: [
    new DailyRotateFile({
      dirname: LOGS_DIR,
      filename: 'exceptions-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d',
      format: sharedFormat
    })
  ],
  rejectionHandlers: [
    new DailyRotateFile({
      dirname: LOGS_DIR,
      filename: 'rejections-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d',
      format: sharedFormat
    })
  ]
});

export default logger;
