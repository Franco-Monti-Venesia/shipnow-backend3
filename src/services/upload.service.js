import uploadRepository from '../repositories/upload.repository.js';
import userRepository from '../repositories/user.repository.js';
import orderRepository from '../repositories/order.repository.js';
import { DOCUMENT_TYPES } from '../config/multer.config.js';
import { Errors } from '../errors/app.error.js';
import logger from '../config/logger.js';

class UploadService {

  /**
   * Sube un documento asociado a un usuario.
   * POST /api/users/:uid/documents
   */
  async uploadUserDocument(userId, file, docType) {
    // Validar que el usuario existe
    const user = await userRepository.getById(userId);
    if (!user) throw Errors.userNotFound();

    // Validar que el archivo fue recibido
    if (!file) throw Errors.fileRequired();

    // Validar tipo de documento
    const validTypes = Object.values(DOCUMENT_TYPES);
    if (!docType || !validTypes.includes(docType)) {
      throw Errors.documentTypeInvalid(docType);
    }

    const docData = {
      originalName:  file.originalname,
      generatedName: file.filename,
      path:          file.path,
      mimetype:      file.mimetype,
      size:          file.size,
      docType,
      uploadedAt:    new Date()
    };

    const updated = await uploadRepository.addDocumentToUser(userId, docData);

    logger.info(`Documento subido para usuario ${userId}: ${file.filename} (tipo: ${docType})`);

    return {
      message:   'Documento subido correctamente',
      document:  docData,
      totalDocs: updated.documents.length
    };
  }

  /**
   * Sube un comprobante asociado a un pedido (orden).
   * POST /api/orders/:oid/voucher
   */
  async uploadOrderVoucher(orderId, file) {
    // Validar que el pedido existe
    const order = await orderRepository.getById(orderId);
    if (!order) throw Errors.orderNotFound();

    // Validar que el archivo fue recibido
    if (!file) throw Errors.fileRequired();

    const voucherData = {
      originalName:  file.originalname,
      generatedName: file.filename,
      path:          file.path,
      mimetype:      file.mimetype,
      size:          file.size,
      uploadedAt:    new Date()
    };

    const updated = await uploadRepository.setOrderVoucher(orderId, voucherData);

    logger.info(`Comprobante subido para pedido ${orderId}: ${file.filename}`);

    return {
      message:  'Comprobante subido correctamente',
      voucher:  voucherData,
      orderId
    };
  }
}

export const uploadService = new UploadService();
