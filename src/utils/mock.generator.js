import { USER_ROLES, PRODUCT_STATUS, ORDER_STATUS, ORDER_PRIORITY, DELIVERY_STATUS } from '../constants/index.js';

// ── helpers ──────────────────────────────────────────────────────────────────

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

const randomPrice = () => parseFloat((Math.random() * 200 + 5).toFixed(2));

const FIRST_NAMES = ['Franco', 'Valentina', 'Lucía', 'Mateo', 'Sofía', 'Nicolás', 'Camila', 'Sebastián', 'Martina', 'Tomás'];
const LAST_NAMES  = ['García', 'López', 'Martínez', 'Rodríguez', 'Fernández', 'González', 'Pérez', 'Sánchez', 'Romero', 'Torres'];
const STREETS     = ['Av. Corrientes', 'Av. Rivadavia', 'San Martín', 'Belgrano', 'Mitre', 'Independencia', 'Sarmiento', 'Lavalle'];
const CITIES      = ['Buenos Aires', 'Rosario', 'Córdoba', 'Mendoza', 'La Plata'];
const CATEGORIES  = ['Electrónica', 'Ropa', 'Alimentos', 'Libros', 'Hogar', 'Deportes'];
const PRODUCTS    = ['Notebook', 'Zapatillas', 'Auriculares', 'Remera', 'Libro de Node.js', 'Silla gamer', 'Monitor', 'Teclado'];

// ── generators ───────────────────────────────────────────────────────────────

export const generateUser = (roleOverride = null) => {
  const firstName = pick(FIRST_NAMES);
  const lastName  = pick(LAST_NAMES);
  const role      = roleOverride || pick(Object.values(USER_ROLES).filter(r => r !== USER_ROLES.ADMIN));
  const index     = randomInt(1, 9999);

  return {
    firstName,
    lastName,
    email:    `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@shipnow.com`,
    password: `hash_${Math.random().toString(36).slice(2, 10)}`,
    role,
    documents: []
  };
};

export const generateDriver = () => generateUser(USER_ROLES.DRIVER);

export const generateProduct = () => {
  const stock = randomInt(0, 50);
  return {
    name:        pick(PRODUCTS),
    description: `Producto de prueba generado automáticamente`,
    price:       randomPrice(),
    stock,
    category:    pick(CATEGORIES),
    status:      stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK
  };
};

export const generateOrder = (customerId) => {
  const itemCount = randomInt(1, 4);
  const items = Array.from({ length: itemCount }, () => {
    const price    = randomPrice();
    const quantity = randomInt(1, 5);
    return { name: pick(PRODUCTS), quantity, price };
  });

  const total    = parseFloat(items.reduce((acc, i) => acc + i.price * i.quantity, 0).toFixed(2));
  const street   = pick(STREETS);
  const number   = randomInt(100, 9999);
  const city     = pick(CITIES);

  return {
    customer:        customerId,
    items,
    deliveryAddress: `${street} ${number}, ${city}`,
    total,
    status:          ORDER_STATUS.CREATED,
    priority:        pick(Object.values(ORDER_PRIORITY)),
    delivery:        null
  };
};

export const generateDelivery = (orderId, driverId = null) => ({
  order:      orderId,
  driver:     driverId,
  status:     driverId ? DELIVERY_STATUS.ASSIGNED : DELIVERY_STATUS.PENDING,
  priority:   pick(Object.values(ORDER_PRIORITY)),
  assignedAt: driverId ? new Date() : null,
  deliveredAt: null
});

// ── bulk generators ───────────────────────────────────────────────────────────

export const generateMockData = (count = 10) => {
  const users    = Array.from({ length: count }, () => generateUser());
  const drivers  = Array.from({ length: Math.ceil(count / 3) }, () => generateDriver());
  const products = Array.from({ length: count }, () => generateProduct());

  // Los pedidos referencian IDs ficticios para el endpoint de solo-preview
  const fakeCustomerIds = users.map((_, i) => `fake_customer_id_${i + 1}`);
  const orders   = fakeCustomerIds.map(id => generateOrder(id));
  const fakeOrderIds = orders.map((_, i) => `fake_order_id_${i + 1}`);
  const deliveries = fakeOrderIds.map((oid, i) => {
    const driver = drivers[i % drivers.length];
    return generateDelivery(oid, `fake_driver_id_${(i % drivers.length) + 1}`);
  });

  return { users, drivers, products, orders, deliveries };
};
