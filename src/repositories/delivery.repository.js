import Delivery from '../models/delivery.model.js';

class DeliveryRepository {
  async getAll() {
    return Delivery.find().select('-__v').lean();
  }

  async getById(id) {
    return Delivery.findById(id).select('-__v').lean();
  }

  async create(data) {
    const delivery = await Delivery.create(data);
    return delivery.toObject();
  }

  async updateStatus(id, status, extra = {}) {
    return Delivery.findByIdAndUpdate(
      id,
      { status, ...extra },
      { new: true, runValidators: true }
    ).select('-__v').lean();
  }

  async delete(id) {
    return Delivery.findByIdAndDelete(id).lean();
  }
}

export default new DeliveryRepository();
