import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { Errors } from '../errors/app.error.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Constantes ────────────────────────────────────────────────────────────────
export const ALLOWED_TYPES   = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
export const MAX_SIZE_BYTES  = 5 * 1024 * 1024; // 5 MB
export const UPLOAD_BASE     = path.join(__dirname, '../../uploads');

export const DOCUMENT_TYPES = Object.freeze({
  DNI:       'dni',
  LICENCIA:  'licencia',
  CONTRATO:  'contrato',
  OTRO:      'otro'
});

// ── Storage factory ───────────────────────────────────────────────────────────
const makeStorage = (subfolder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, path.join(UPLOAD_BASE, subfolder));
    },
    filename: (req, file, cb) => {
      const ext       = path.extname(file.originalname).toLowerCase();
      const timestamp = Date.now();
      const safe      = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `${timestamp}-${safe}`);
    }
  });

// ── Filter de tipos permitidos ────────────────────────────────────────────────
const fileFilter = (req, file, cb) => {
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    return cb(Errors.fileTypeInvalid(file.mimetype), false);
  }
  cb(null, true);
};

// ── Instancias de Multer por carpeta ─────────────────────────────────────────

/** Para documentos de usuario (documents/) */
export const uploadDocument = multer({
  storage:  makeStorage('documents'),
  fileFilter,
  limits:   { fileSize: MAX_SIZE_BYTES }
});

/** Para licencias de repartidores (licenses/) */
export const uploadLicense = multer({
  storage:  makeStorage('licenses'),
  fileFilter,
  limits:   { fileSize: MAX_SIZE_BYTES }
});

/** Para comprobantes de entrega (vouchers/) */
export const uploadVoucher = multer({
  storage:  makeStorage('vouchers'),
  fileFilter,
  limits:   { fileSize: MAX_SIZE_BYTES }
});

// ── Middleware para convertir errores de Multer a AppError ────────────────────
export const handleMulterError = (err, req, res, next) => {
  if (!err) return next();

  if (err.code === 'LIMIT_FILE_SIZE')        return next(Errors.fileTooLarge());
  if (err.code === 'LIMIT_UNEXPECTED_FILE')  return next(Errors.fileFieldInvalid());
  if (err instanceof multer.MulterError)     return next(Errors.fileSaveError(err.message));
  if (err.name === 'AppError')               return next(err);

  return next(Errors.fileSaveError(err.message));
};
