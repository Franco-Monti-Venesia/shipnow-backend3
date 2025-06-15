import Delivery from '../models/delivery.model.js';

class DeliveryRepository {
  /**
   * Devuelve entregas paginadas con filtros opcionales.
   * @param {object} pagination - { skip, limit }
   * @param {object} filters    - { status, driver }
   */
  async getAll({ skip = 0, limit = 20 } = {}, filters = {}) {
    const query = {};
    if (filters.status) query.status = filters.status;
    if (filters.driver) query.driver = filters.driver;

    const [docs, total] = await Promise.all([
      Delivery.find(query).select('-__v').skip(skip).limit(limit).lean(),
      Delivery.countDocuments(query)
    ]);
    return { docs, total };
  }

  async getById(id) { return Delivery.findById(id).select('-__v').lean(); }
  async create(data) { const d = await Delivery.create(data); return d.toObject(); }
  async updateStatus(id, status, extra = {}) { return Delivery.findByIdAndUpdate(id, { status, ...extra }, { new: true }).select('-__v').lean(); }
  async delete(id) { return Delivery.findByIdAndDelete(id).lean(); }
}

export default new DeliveryRepository();
