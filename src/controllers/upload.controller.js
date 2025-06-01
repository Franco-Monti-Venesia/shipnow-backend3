import { uploadService } from '../services/upload.service.js';

// POST /api/users/:uid/documents
export const uploadUserDocument = async (req, res, next) => {
  try {
    const result = await uploadService.uploadUserDocument(
      req.params.uid,
      req.file,
      req.body.docType
    );
    res.status(201).json({ status: 'success', payload: result });
  } catch (err) { next(err); }
};

// POST /api/orders/:oid/voucher
export const uploadOrderVoucher = async (req, res, next) => {
  try {
    const result = await uploadService.uploadOrderVoucher(
      req.params.oid,
      req.file
    );
    res.status(201).json({ status: 'success', payload: result });
  } catch (err) { next(err); }
};
