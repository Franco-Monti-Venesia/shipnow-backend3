import deliveryRepository from '../repositories/delivery.repository.js';
import orderRepository from '../repositories/order.repository.js';
import userRepository from '../repositories/user.repository.js';
import { DELIVERY_STATUS, ORDER_STATUS, USER_ROLES } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';

class DeliveryService {
  async getAll() {
    return deliveryRepository.getAll();
  }

  async getById(id) {
    const delivery = await deliveryRepository.getById(id);
    if (!delivery) throw Errors.deliveryNotFound();
    return delivery;
  }

  async create(data) {
    const { order, driver, priority } = data;

    if (!order || !driver) throw Errors.deliveryMissingFields();

    const existingOrder = await orderRepository.getById(order);
    if (!existingOrder) throw Errors.orderNotFound();

    const existingDriver = await userRepository.getById(driver);
    if (!existingDriver) throw Errors.userNotFound();

    if (existingDriver.role !== USER_ROLES.DRIVER)
      throw Errors.deliveryInvalidDriverRole(existingDriver.role);

    if (existingOrder.status !== ORDER_STATUS.CREATED)
      throw Errors.deliveryOrderAlreadyAssigned();

    const newDelivery = await deliveryRepository.create({
      order,
      driver,
      priority: priority || 'normal',
      status: DELIVERY_STATUS.ASSIGNED,
      assignedAt: new Date()
    });

    await orderRepository.updateDelivery(order, newDelivery._id, ORDER_STATUS.ASSIGNED);

    return newDelivery;
  }

  async updateStatus(id, status) {
    if (!status) throw Errors.deliveryMissingStatus();

    const delivery = await deliveryRepository.getById(id);
    if (!delivery) throw Errors.deliveryNotFound();

    if (delivery.status === DELIVERY_STATUS.DELIVERED)
      throw Errors.deliveryAlreadyCompleted();

    const extra = {};
    if (status === DELIVERY_STATUS.DELIVERED) {
      extra.deliveredAt = new Date();
      await orderRepository.updateStatus(delivery.order, ORDER_STATUS.DELIVERED);
    }

    return deliveryRepository.updateStatus(id, status, extra);
  }

  async delete(id) {
    const delivery = await deliveryRepository.delete(id);
    if (!delivery) throw Errors.deliveryNotFound();
    return delivery;
  }
}

export default new DeliveryService();
