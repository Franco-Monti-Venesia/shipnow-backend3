import orderRepository    from '../repositories/order.repository.js';
import userRepository     from '../repositories/user.repository.js';
import { ORDER_STATUS, ORDER_PRIORITY, USER_ROLES } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';
import logger from '../config/logger.js';

class OrderService {
  /**
   * Lista pedidos con paginación y filtros opcionales.
   * @param {object} pagination - { skip, limit, page }
   * @param {object} filters    - { status, customer } (extraídos del query)
   */
  async getAll(pagination, filters = {}) {
    const { docs, total } = await orderRepository.getAll(pagination, filters);
    const { page, limit } = pagination;
    return {
      docs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    };
  }

  async getById(id) {
    const o = await orderRepository.getById(id);
    if (!o) { logger.warning(`Pedido no encontrado: ${id}`); throw Errors.orderNotFound(); }
    return o;
  }

  async create(data) {
    const { customer, items, deliveryAddress, priority } = data;
    if (!customer || !deliveryAddress) throw Errors.orderMissingFields();
    if (!items || items.length === 0)  throw Errors.orderEmptyItems();

    const user = await userRepository.getById(customer);
    if (!user) throw Errors.userNotFound();
    if (user.role === USER_ROLES.DRIVER) throw Errors.orderDriverForbidden();

    const total        = parseFloat(items.reduce((acc, i) => acc + i.price * i.quantity, 0).toFixed(2));
    const shippingCost = items.reduce((acc, i) => acc + i.quantity * 10, 0);

    const newOrder = await orderRepository.create({
      customer, items, deliveryAddress, total,
      priority: priority || ORDER_PRIORITY.NORMAL,
      status: ORDER_STATUS.CREATED
    });

    logger.info(`Pedido creado: ${newOrder._id} | Cliente: ${customer} | Total: $${total}`);
    return { order: newOrder, shippingCost, message: 'Pedido creado correctamente' };
  }

  async updateStatus(id, status) {
    if (!status) throw Errors.orderMissingStatus();
    const order = await orderRepository.getById(id);
    if (!order)  throw Errors.orderNotFound();
    if (order.status === ORDER_STATUS.DELIVERED) throw Errors.orderAlreadyDelivered();
    const updated = await orderRepository.updateStatus(id, status);
    logger.info(`Pedido ${id} → ${status}`);
    return updated;
  }

  async delete(id) {
    const o = await orderRepository.delete(id);
    if (!o) throw Errors.orderNotFound();
    return o;
  }
}

export const orderService = new OrderService();
