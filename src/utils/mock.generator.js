import { USER_ROLES, PRODUCT_STATUS, ORDER_STATUS, ORDER_PRIORITY, DELIVERY_STATUS } from '../constants/index.js';

const pick  = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randPrice = () => parseFloat((Math.random() * 200 + 5).toFixed(2));

const FIRST_NAMES = ['Franco','Valentina','Lucía','Mateo','Sofía','Nicolás','Camila','Sebastián','Martina','Tomás'];
const LAST_NAMES  = ['García','López','Martínez','Rodríguez','Fernández','González','Pérez','Sánchez','Romero','Torres'];
const STREETS     = ['Av. Corrientes','Av. Rivadavia','San Martín','Belgrano','Mitre','Independencia'];
const CITIES      = ['Buenos Aires','Rosario','Córdoba','Mendoza','La Plata'];
const CATEGORIES  = ['Electrónica','Ropa','Alimentos','Libros','Hogar','Deportes'];
const PRODUCTS    = ['Notebook','Zapatillas','Auriculares','Remera','Libro','Silla gamer','Monitor','Teclado'];

export const generateUser = (roleOverride = null) => {
  const firstName = pick(FIRST_NAMES);
  const lastName  = pick(LAST_NAMES);
  const role      = roleOverride || pick(Object.values(USER_ROLES).filter(r => r !== USER_ROLES.ADMIN));
  return { firstName, lastName, email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${randInt(1,9999)}@shipnow.com`, password: `hash_${Math.random().toString(36).slice(2,10)}`, role, documents: [] };
};

export const generateDriver  = () => generateUser(USER_ROLES.DRIVER);

export const generateProduct = () => {
  const stock = randInt(0, 50);
  return { name: pick(PRODUCTS), description: 'Producto de prueba', price: randPrice(), stock, category: pick(CATEGORIES), status: stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK };
};

export const generateOrder = (customerId) => {
  const items = Array.from({ length: randInt(1, 4) }, () => ({ name: pick(PRODUCTS), quantity: randInt(1, 5), price: randPrice() }));
  const total = parseFloat(items.reduce((acc, i) => acc + i.price * i.quantity, 0).toFixed(2));
  return { customer: customerId, items, deliveryAddress: `${pick(STREETS)} ${randInt(100,9999)}, ${pick(CITIES)}`, total, status: ORDER_STATUS.CREATED, priority: pick(Object.values(ORDER_PRIORITY)), delivery: null };
};

export const generateDelivery = (orderId, driverId = null) => ({
  order: orderId, driver: driverId,
  status: driverId ? DELIVERY_STATUS.ASSIGNED : DELIVERY_STATUS.PENDING,
  priority: pick(Object.values(ORDER_PRIORITY)),
  assignedAt: driverId ? new Date() : null, deliveredAt: null
});

export const generateMockData = (count = 10) => {
  const users     = Array.from({ length: count }, () => generateUser());
  const drivers   = Array.from({ length: Math.ceil(count / 3) }, () => generateDriver());
  const products  = Array.from({ length: count }, () => generateProduct());
  const fakeIds   = users.map((_, i) => `fake_customer_id_${i + 1}`);
  const orders    = fakeIds.map(id => generateOrder(id));
  const fakeOIds  = orders.map((_, i) => `fake_order_id_${i + 1}`);
  const deliveries = fakeOIds.map((oid, i) => generateDelivery(oid, `fake_driver_id_${(i % drivers.length) + 1}`));
  return { users, drivers, products, orders, deliveries };
};
