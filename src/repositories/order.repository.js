import Order from '../models/order.model.js';

class OrderRepository {
  async getAll() {
    return Order.find().select('-__v').lean();
  }

  async getById(id) {
    return Order.findById(id).select('-__v').lean();
  }

  async create(data) {
    const order = await Order.create(data);
    return order.toObject();
  }

  async updateStatus(id, status) {
    return Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).select('-__v').lean();
  }

  async updateDelivery(id, deliveryId, status) {
    return Order.findByIdAndUpdate(
      id,
      { status, delivery: deliveryId },
      { new: true }
    ).lean();
  }

  async delete(id) {
    return Order.findByIdAndDelete(id).lean();
  }
}

export default new OrderRepository();
