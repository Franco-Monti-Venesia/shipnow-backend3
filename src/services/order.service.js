import orderRepository from '../repositories/order.repository.js';
import userRepository from '../repositories/user.repository.js';
import { ORDER_STATUS, ORDER_PRIORITY, USER_ROLES } from '../constants/index.js';

class OrderService {
  async getAll() {
    return orderRepository.getAll();
  }

  async getById(id) {
    const order = await orderRepository.getById(id);
    if (!order) throw { status: 404, message: 'Pedido no encontrado' };
    return order;
  }

  async create(data) {
    const { customer, items, deliveryAddress, priority } = data;

    if (!customer) throw { status: 400, message: 'El cliente es obligatorio' };
    if (!items || items.length === 0) throw { status: 400, message: 'Faltan los items del pedido' };
    if (!deliveryAddress) throw { status: 400, message: 'La dirección de entrega es obligatoria' };

    // Validar que el usuario existe
    const user = await userRepository.getById(customer);
    if (!user) throw { status: 404, message: 'El usuario no existe' };

    // Regla de negocio: los repartidores no pueden crear pedidos
    if (user.role === USER_ROLES.DRIVER)
      throw { status: 403, message: 'Los repartidores no pueden crear pedidos' };

    // Cálculo de negocio: total
    const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const newOrder = await orderRepository.create({
      customer,
      items,
      deliveryAddress,
      total,
      priority: priority || ORDER_PRIORITY.NORMAL,
      status: ORDER_STATUS.CREATED
    });

    // Cálculo de negocio: costo de envío
    const shippingCost = items.reduce((acc, item) => acc + item.quantity * 10, 0);

    console.log(`[EMAIL SIMULADO] Pedido ${newOrder._id} creado. Total: $${total}`);

    return { order: newOrder, shippingCost, message: 'Pedido creado y email enviado' };
  }

  async updateStatus(id, status) {
    if (!status) throw { status: 400, message: 'El estado es obligatorio' };

    const order = await orderRepository.getById(id);
    if (!order) throw { status: 404, message: 'Pedido no encontrado' };

    // Regla de negocio: pedido entregado es inmutable
    if (order.status === ORDER_STATUS.DELIVERED)
      throw { status: 409, message: 'El pedido ya fue entregado y no puede modificarse' };

    return orderRepository.updateStatus(id, status);
  }

  async delete(id) {
    const order = await orderRepository.delete(id);
    if (!order) throw { status: 404, message: 'Pedido no encontrado' };
    return order;
  }
}

export default new OrderService();
