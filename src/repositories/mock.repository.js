import User from '../models/user.model.js';
import Product from '../models/product.model.js';
import Order from '../models/order.model.js';
import Delivery from '../models/delivery.model.js';
import { generateUser, generateDriver, generateProduct, generateOrder, generateDelivery } from '../utils/mock.generator.js';
import { ORDER_STATUS } from '../constants/index.js';

class MockRepository {
  async insertUsers(count)    { return User.insertMany(Array.from({ length: count }, () => generateUser())); }
  async insertDrivers(count)  { return User.insertMany(Array.from({ length: count }, () => generateDriver())); }
  async insertProducts(count) { return Product.insertMany(Array.from({ length: count }, () => generateProduct())); }
  async insertOrders(orders)  { return Order.insertMany(orders); }
  async insertDeliveries(deliveries) { return Delivery.insertMany(deliveries); }

  async insertFullDataset(count) {
    const customers  = await this.insertUsers(count);
    const drivers    = await this.insertDrivers(Math.ceil(count / 2));
    const products   = await this.insertProducts(count);
    const ordersData = customers.map(c => generateOrder(c._id));
    const orders     = await this.insertOrders(ordersData);
    const delivsData = orders.map((o, i) => generateDelivery(o._id, drivers[i % drivers.length]._id));
    const deliveries = await this.insertDeliveries(delivsData);
    await Promise.all(orders.map((o, i) =>
      Order.findByIdAndUpdate(o._id, { delivery: deliveries[i]._id, status: ORDER_STATUS.ASSIGNED })
    ));
    return { inserted: { customers: customers.length, drivers: drivers.length, products: products.length, orders: orders.length, deliveries: deliveries.length } };
  }

  async clearAll() {
    const [u, p, o, d] = await Promise.all([User.deleteMany({}), Product.deleteMany({}), Order.deleteMany({}), Delivery.deleteMany({})]);
    return { deleted: { users: u.deletedCount, products: p.deletedCount, orders: o.deletedCount, deliveries: d.deletedCount } };
  }
}
export default new MockRepository();
