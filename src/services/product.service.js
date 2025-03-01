import productRepository from '../repositories/product.repository.js';
import { PRODUCT_STATUS } from '../constants/index.js';

class ProductService {
  async getAll() {
    return productRepository.getAll();
  }

  // Negocio: solo devuelve productos disponibles (con stock)
  async getAvailable() {
    return productRepository.getAll({ status: PRODUCT_STATUS.AVAILABLE });
  }

  async getById(id) {
    const product = await productRepository.getById(id);
    if (!product) throw { status: 404, message: 'Producto no encontrado' };
    return product;
  }

  async create(data) {
    const { name, description, price, stock, category, status } = data;

    // Validaciones de negocio
    if (!name || price === undefined || stock === undefined)
      throw { status: 400, message: 'Faltan datos obligatorios: name, price, stock' };
    if (price < 0) throw { status: 400, message: 'El precio no puede ser negativo' };
    if (stock < 0) throw { status: 400, message: 'El stock no puede ser negativo' };

    // Regla de negocio: status automático según stock
    const resolvedStatus = stock > 0
      ? (status || PRODUCT_STATUS.AVAILABLE)
      : PRODUCT_STATUS.OUT_OF_STOCK;

    return productRepository.create({
      name, description, price, stock, category,
      status: resolvedStatus
    });
  }

  async update(id, data) {
    const product = await productRepository.getById(id);
    if (!product) throw { status: 404, message: 'Producto no encontrado' };

    if (data.price !== undefined && data.price < 0)
      throw { status: 400, message: 'El precio no puede ser negativo' };
    if (data.stock !== undefined && data.stock < 0)
      throw { status: 400, message: 'El stock no puede ser negativo' };

    // Regla de negocio: recalcular status si cambia el stock
    if (data.stock !== undefined) {
      data.status = data.stock > 0
        ? (data.status || PRODUCT_STATUS.AVAILABLE)
        : PRODUCT_STATUS.OUT_OF_STOCK;
    }

    return productRepository.update(id, data);
  }

  async delete(id) {
    const product = await productRepository.delete(id);
    if (!product) throw { status: 404, message: 'Producto no encontrado' };
    return product;
  }
}

export default new ProductService();
