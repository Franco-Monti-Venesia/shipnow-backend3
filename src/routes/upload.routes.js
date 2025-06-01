import { Router } from 'express';
import { uploadDocument, uploadVoucher, handleMulterError } from '../config/multer.config.js';
import { uploadUserDocument, uploadOrderVoucher } from '../controllers/upload.controller.js';

const router = Router();

/**
 * POST /api/users/:uid/documents
 * Sube un documento asociado a un usuario.
 * multipart/form-data con campo "document" y body "docType"
 */
router.post(
  '/users/:uid/documents',
  uploadDocument.single('document'),
  handleMulterError,
  uploadUserDocument
);

/**
 * POST /api/orders/:oid/voucher
 * Sube un comprobante de entrega asociado a un pedido.
 * multipart/form-data con campo "voucher"
 */
router.post(
  '/orders/:oid/voucher',
  uploadVoucher.single('voucher'),
  handleMulterError,
  uploadOrderVoucher
);

export default router;
