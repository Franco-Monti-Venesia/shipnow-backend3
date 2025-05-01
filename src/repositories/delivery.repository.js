import Delivery from '../models/delivery.model.js';
class DeliveryRepository {
  async getAll() { return Delivery.find().select('-__v').lean(); }
  async getById(id) { return Delivery.findById(id).select('-__v').lean(); }
  async create(data) { const d = await Delivery.create(data); return d.toObject(); }
  async updateStatus(id, status, extra = {}) { return Delivery.findByIdAndUpdate(id, { status, ...extra }, { new: true }).select('-__v').lean(); }
  async delete(id) { return Delivery.findByIdAndDelete(id).lean(); }
}
export default new DeliveryRepository();
