import productRepository from '../repositories/product.repository.js';
import { PRODUCT_STATUS } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';

class ProductService {
  async getAll() {
    return productRepository.getAll();
  }

  async getAvailable() {
    return productRepository.getAll({ status: PRODUCT_STATUS.AVAILABLE });
  }

  async getById(id) {
    const product = await productRepository.getById(id);
    if (!product) throw Errors.productNotFound();
    return product;
  }

  async create(data) {
    const { name, description, price, stock, category, status } = data;

    if (!name || price === undefined || stock === undefined)
      throw Errors.productMissingFields();
    if (price < 0) throw Errors.productInvalidPrice();
    if (stock < 0) throw Errors.productInvalidStock();

    const resolvedStatus = stock > 0
      ? (status || PRODUCT_STATUS.AVAILABLE)
      : PRODUCT_STATUS.OUT_OF_STOCK;

    return productRepository.create({ name, description, price, stock, category, status: resolvedStatus });
  }

  async update(id, data) {
    const product = await productRepository.getById(id);
    if (!product) throw Errors.productNotFound();

    if (data.price !== undefined && data.price < 0) throw Errors.productInvalidPrice();
    if (data.stock !== undefined && data.stock < 0) throw Errors.productInvalidStock();

    if (data.stock !== undefined) {
      data.status = data.stock > 0
        ? (data.status || PRODUCT_STATUS.AVAILABLE)
        : PRODUCT_STATUS.OUT_OF_STOCK;
    }

    return productRepository.update(id, data);
  }

  async delete(id) {
    const product = await productRepository.delete(id);
    if (!product) throw Errors.productNotFound();
    return product;
  }
}

export default new ProductService();
