import Order from '../models/order.model.js';

class OrderRepository {
  /**
   * Devuelve pedidos paginados con filtros opcionales.
   * @param {object} pagination - { skip, limit }
   * @param {object} filters    - { status, customer }
   */
  async getAll({ skip = 0, limit = 20 } = {}, filters = {}) {
    const query = {};
    if (filters.status)   query.status   = filters.status;
    if (filters.customer) query.customer = filters.customer;

    const [docs, total] = await Promise.all([
      Order.find(query).select('-__v').skip(skip).limit(limit).lean(),
      Order.countDocuments(query)
    ]);
    return { docs, total };
  }

  async getById(id)         { return Order.findById(id).select('-__v').lean(); }
  async create(data)        { const o = await Order.create(data); return o.toObject(); }
  async updateStatus(id, status) { return Order.findByIdAndUpdate(id, { status }, { new: true }).select('-__v').lean(); }
  async updateDelivery(id, deliveryId, status) { return Order.findByIdAndUpdate(id, { status, delivery: deliveryId }, { new: true }).lean(); }
  async delete(id)          { return Order.findByIdAndDelete(id).lean(); }
}

export default new OrderRepository();
