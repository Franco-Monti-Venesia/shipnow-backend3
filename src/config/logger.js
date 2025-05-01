import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGS_DIR  = path.join(__dirname, '../../logs');

const CUSTOM_LEVELS = {
  levels: { fatal: 0, error: 1, warning: 2, info: 3, http: 4, debug: 5 },
  colors: { fatal: 'red bold', error: 'red', warning: 'yellow', info: 'green', http: 'cyan', debug: 'magenta' }
};

winston.addColors(CUSTOM_LEVELS.colors);

const fmt = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    const base = `${timestamp} [${level.padEnd(7)}] ${message}`;
    return stack ? `${base}\n${stack}` : base;
  })
);

const isDev = (process.env.NODE_ENV || 'development') === 'development';

const logger = winston.createLogger({
  levels: CUSTOM_LEVELS.levels,
  transports: [
    new winston.transports.Console({
      level: isDev ? 'debug' : 'info',
      format: winston.format.combine(winston.format.colorize({ all: true }), fmt)
    }),
    new DailyRotateFile({
      level: 'error', dirname: LOGS_DIR,
      filename: 'error-%DATE%.log', datePattern: 'YYYY-MM-DD',
      maxFiles: '14d', maxSize: '10m', zippedArchive: true, format: fmt
    }),
    new DailyRotateFile({
      level: 'info', dirname: LOGS_DIR,
      filename: 'combined-%DATE%.log', datePattern: 'YYYY-MM-DD',
      maxFiles: '7d', maxSize: '20m', zippedArchive: true, format: fmt
    })
  ]
});

export default logger;
