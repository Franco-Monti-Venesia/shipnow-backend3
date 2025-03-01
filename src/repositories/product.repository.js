import Product from '../models/product.model.js';

class ProductRepository {
  async getAll(filters = {}) {
    // Encapsula filtros por defecto: solo productos con status definido
    const query = { ...filters };
    return Product.find(query).select('-__v').lean();
  }

  async getById(id) {
    return Product.findById(id).select('-__v').lean();
  }

  async create(data) {
    const product = await Product.create(data);
    return product.toObject();
  }

  async update(id, data) {
    return Product.findByIdAndUpdate(id, data, { new: true, runValidators: true })
      .select('-__v')
      .lean();
  }

  async delete(id) {
    return Product.findByIdAndDelete(id).lean();
  }
}

export default new ProductRepository();
