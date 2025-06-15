import deliveryRepository from '../repositories/delivery.repository.js';
import orderRepository    from '../repositories/order.repository.js';
import userRepository     from '../repositories/user.repository.js';
import { DELIVERY_STATUS, ORDER_STATUS, USER_ROLES } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';
import logger from '../config/logger.js';

class DeliveryService {
  async getAll(pagination, filters = {}) {
    const { docs, total } = await deliveryRepository.getAll(pagination, filters);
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
    const d = await deliveryRepository.getById(id);
    if (!d) throw Errors.deliveryNotFound();
    return d;
  }

  async create(data) {
    const { order: orderId, driver } = data;
    if (!orderId || !driver) throw Errors.deliveryMissingFields();

    const order = await orderRepository.getById(orderId);
    if (!order) throw Errors.orderNotFound();
    if (order.status === ORDER_STATUS.DELIVERED) throw Errors.orderAlreadyDelivered();

    const driverUser = await userRepository.getById(driver);
    if (!driverUser || driverUser.role !== USER_ROLES.DRIVER) throw Errors.deliveryInvalidDriver();

    const delivery = await deliveryRepository.create({ order: orderId, driver, status: DELIVERY_STATUS.PENDING });
    await orderRepository.updateDelivery(orderId, delivery._id, ORDER_STATUS.IN_TRANSIT);
    logger.info(`Entrega creada: ${delivery._id} | Pedido: ${orderId} | Driver: ${driver}`);
    return delivery;
  }

  async updateStatus(id, status) {
    if (!status) throw Errors.deliveryMissingStatus();
    const delivery = await deliveryRepository.getById(id);
    if (!delivery) throw Errors.deliveryNotFound();

    const updated = await deliveryRepository.updateStatus(id, status);
    if (status === DELIVERY_STATUS.DELIVERED) {
      await orderRepository.updateStatus(delivery.order, ORDER_STATUS.DELIVERED);
    }
    logger.info(`Entrega ${id} → ${status}`);
    return updated;
  }

  async delete(id) {
    const d = await deliveryRepository.delete(id);
    if (!d) throw Errors.deliveryNotFound();
    return d;
  }
}

export const deliveryService = new DeliveryService();
