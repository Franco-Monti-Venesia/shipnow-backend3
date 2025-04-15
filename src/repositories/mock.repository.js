import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import Order from '../models/order.model.js';
import Delivery from '../models/delivery.model.js';
import { generateUser, generateDriver, generateProduct } from '../utils/mock.generator.js';
import { USER_ROLES, DELIVERY_STATUS, ORDER_STATUS } from '../constants/index.js';

class MockRepository {

  // Insertar N usuarios reales en MongoDB
  async insertUsers(count = 10) {
    const data = Array.from({ length: count }, () => generateUser());
    return User.insertMany(data);
  }

  // Insertar N repartidores reales en MongoDB
  async insertDrivers(count = 5) {
    const data = Array.from({ length: count }, () => generateDriver());
    return User.insertMany(data);
  }

  // Insertar N productos reales en MongoDB
  async insertProducts(count = 10) {
    const data = Array.from({ length: count }, () => generateProduct());
    return Product.insertMany(data);
  }

  // Insertar pedidos reales con referencias a usuarios reales existentes
  async insertOrders(orders) {
    return Order.insertMany(orders);
  }

  // Insertar entregas reales con referencias a pedidos y repartidores reales
  async insertDeliveries(deliveries) {
    return Delivery.insertMany(deliveries);
  }

  // Insertar el dataset completo con relaciones reales
  async insertFullDataset(count = 10) {
    // 1. Crear usuarios y repartidores reales
    const customers = await this.insertUsers(count);
    const drivers   = await this.insertDrivers(Math.ceil(count / 2));

    // 2. Crear productos
    const products  = await this.insertProducts(count);

    // 3. Crear pedidos asociados a clientes reales
    const { generateOrder } = await import('../utils/mock.generator.js');
    const ordersData = customers.map(c => generateOrder(c._id));
    const orders = await this.insertOrders(ordersData);

    // 4. Crear entregas asociadas a pedidos y repartidores reales
    const { generateDelivery } = await import('../utils/mock.generator.js');
    const deliveriesData = orders.map((o, i) => {
      const driver = drivers[i % drivers.length];
      return generateDelivery(o._id, driver._id);
    });
    const deliveries = await this.insertDeliveries(deliveriesData);

    // 5. Actualizar pedidos con referencia a su entrega
    await Promise.all(
      orders.map((o, i) =>
        Order.findByIdAndUpdate(o._id, {
          delivery: deliveries[i]._id,
          status: ORDER_STATUS.ASSIGNED
        })
      )
    );

    return {
      inserted: {
        customers: customers.length,
        drivers:   drivers.length,
        products:  products.length,
        orders:    orders.length,
        deliveries: deliveries.length
      }
    };
  }

  // Limpiar todos los datos de mock (útil para tests)
  async clearAll() {
    const [users, products, orders, deliveries] = await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Delivery.deleteMany({})
    ]);
    return {
      deleted: {
        users:      users.deletedCount,
        products:   products.deletedCount,
        orders:     orders.deletedCount,
        deliveries: deliveries.deletedCount
      }
    };
  }
}

export default new MockRepository();
