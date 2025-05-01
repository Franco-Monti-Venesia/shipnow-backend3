import Product from '../models/product.model.js';
class ProductRepository {
  async getAll(filters = {}) { return Product.find(filters).select('-__v').lean(); }
  async getById(id) { return Product.findById(id).select('-__v').lean(); }
  async create(data) { const p = await Product.create(data); return p.toObject(); }
  async update(id, data) { return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).select('-__v').lean(); }
  async delete(id) { return Product.findByIdAndDelete(id).lean(); }
}
export default new ProductRepository();
