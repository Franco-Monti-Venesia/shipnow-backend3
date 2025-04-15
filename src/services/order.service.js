import orderRepository from '../repositories/order.repository.js';
import userRepository from '../repositories/user.repository.js';
import { ORDER_STATUS, ORDER_PRIORITY, USER_ROLES } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';
import logger from '../config/logger.js';

class OrderService {
  async getAll() {
    return orderRepository.getAll();
  }

  async getById(id) {
    const order = await orderRepository.getById(id);
    if (!order) {
      logger.warning(`Pedido no encontrado: ID ${id}`);
      throw Errors.orderNotFound();
    }
    return order;
  }

  async create(data) {
    const { customer, items, deliveryAddress, priority } = data;

    if (!customer) throw Errors.orderMissingFields();
    if (!items || items.length === 0) throw Errors.orderEmptyItems();
    if (!deliveryAddress) throw Errors.orderMissingFields();

    const user = await userRepository.getById(customer);
    if (!user) throw Errors.userNotFound();

    if (user.role === USER_ROLES.DRIVER)
      throw Errors.orderDriverForbidden();

    const total = parseFloat(
      items.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)
    );
    const shippingCost = items.reduce((acc, item) => acc + item.quantity * 10, 0);

    const newOrder = await orderRepository.create({
      customer,
      items,
      deliveryAddress,
      total,
      priority: priority || ORDER_PRIORITY.NORMAL,
      status: ORDER_STATUS.CREATED
    });

    logger.info(`Pedido creado correctamente: ID ${newOrder._id} | Cliente: ${customer} | Total: $${total}`);
    return { order: newOrder, shippingCost, message: 'Pedido creado correctamente' };
  }

  async updateStatus(id, status) {
    if (!status) throw Errors.orderMissingStatus();

    const order = await orderRepository.getById(id);
    if (!order) throw Errors.orderNotFound();

    if (order.status === ORDER_STATUS.DELIVERED)
      throw Errors.orderAlreadyDelivered();

    const updated = await orderRepository.updateStatus(id, status);
    logger.info(`Pedido ${id} actualizado a estado: ${status}`);
    return updated;
  }

  async delete(id) {
    const order = await orderRepository.delete(id);
    if (!order) throw Errors.orderNotFound();
    logger.info(`Pedido eliminado: ID ${id}`);
    return order;
  }
}

export default new OrderService();
