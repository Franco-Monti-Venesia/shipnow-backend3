import User from '../models/user.model.js';
import Order from '../models/order.model.js';

class UploadRepository {
  // Agrega un documento al array documents del usuario
  async addDocumentToUser(userId, docData) {
    return User.findByIdAndUpdate(
      userId,
      { $push: { documents: docData } },
      { new: true }
    ).select('-__v -password').lean();
  }

  // Reemplaza el comprobante del pedido
  async setOrderVoucher(orderId, voucherData) {
    return Order.findByIdAndUpdate(
      orderId,
      { voucher: voucherData },
      { new: true }
    ).select('-__v').lean();
  }
}

export default new UploadRepository();
