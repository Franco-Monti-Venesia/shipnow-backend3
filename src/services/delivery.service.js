import deliveryRepository from '../repositories/delivery.repository.js';
import orderRepository from '../repositories/order.repository.js';
import userRepository from '../repositories/user.repository.js';
import { DELIVERY_STATUS, ORDER_STATUS, USER_ROLES } from '../constants/index.js';

class DeliveryService {
  async getAll() {
    return deliveryRepository.getAll();
  }

  async getById(id) {
    const delivery = await deliveryRepository.getById(id);
    if (!delivery) throw { status: 404, message: 'Entrega no encontrada' };
    return delivery;
  }

  async create(data) {
    const { order, driver, priority } = data;

    if (!order) throw { status: 400, message: 'El pedido es obligatorio' };
    if (!driver) throw { status: 400, message: 'El repartidor es obligatorio' };

    // Validar existencia del pedido
    const existingOrder = await orderRepository.getById(order);
    if (!existingOrder) throw { status: 404, message: 'El pedido no existe' };

    // Validar existencia del repartidor
    const existingDriver = await userRepository.getById(driver);
    if (!existingDriver) throw { status: 404, message: 'El repartidor no existe' };

    // Regla de negocio: solo usuarios con rol driver pueden ser asignados
    if (existingDriver.role !== USER_ROLES.DRIVER)
      throw { status: 400, message: 'El usuario no tiene rol de repartidor', role: existingDriver.role };

    // Regla de negocio: solo pedidos en estado 'created' pueden asignarse
    if (existingOrder.status !== ORDER_STATUS.CREATED)
      throw { status: 409, message: 'El pedido ya fue asignado o procesado', currentStatus: existingOrder.status };

    const newDelivery = await deliveryRepository.create({
      order,
      driver,
      priority: priority || 'normal',
      status: DELIVERY_STATUS.ASSIGNED,
      assignedAt: new Date()
    });

    // Actualizar el estado del pedido a 'assigned'
    await orderRepository.updateDelivery(order, newDelivery._id, ORDER_STATUS.ASSIGNED);

    console.log(`Entrega ${newDelivery._id} creada para el pedido ${order}`);

    return newDelivery;
  }

  async updateStatus(id, status) {
    if (!status) throw { status: 400, message: 'El estado es obligatorio' };

    const delivery = await deliveryRepository.getById(id);
    if (!delivery) throw { status: 404, message: 'Entrega no encontrada' };

    // Regla de negocio: entrega completada es inmutable
    if (delivery.status === DELIVERY_STATUS.DELIVERED)
      throw { status: 409, message: 'La entrega ya fue completada' };

    const extra = {};
    if (status === DELIVERY_STATUS.DELIVERED) {
      extra.deliveredAt = new Date();
      // Actualizar el pedido a delivered también
      await orderRepository.updateStatus(delivery.order, ORDER_STATUS.DELIVERED);
    }

    const updated = await deliveryRepository.updateStatus(id, status, extra);
    console.log(`Entrega ${id} actualizada a: ${status}`);
    return updated;
  }

  async delete(id) {
    const delivery = await deliveryRepository.delete(id);
    if (!delivery) throw { status: 404, message: 'Entrega no encontrada' };
    return delivery;
  }
}

export default new DeliveryService();
