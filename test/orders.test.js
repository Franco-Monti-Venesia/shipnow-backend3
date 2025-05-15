/**
 * test/orders.test.js
 * Tests funcionales para /api/orders
 */

import { expect } from 'chai';
import request from 'supertest';
import { app, connectTestDB, disconnectTestDB, clearTestDB } from './helpers/setup.js';

const VALID_CUSTOMER = {
  firstName: 'Franco', lastName: 'Test',
  email: 'customer@shipnow.com', password: 'Pass123', role: 'customer'
};

const VALID_DRIVER = {
  firstName: 'Conductor', lastName: 'Test',
  email: 'driver@shipnow.com', password: 'Pass123', role: 'driver'
};

const makeOrderBody = (customerId) => ({
  customer:        customerId,
  items:           [{ name: 'Notebook', quantity: 2, price: 599.99 }],
  deliveryAddress: 'Av. Corrientes 1234, Buenos Aires',
  priority:        'normal'
});

describe('📦 Orders — /api/orders', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });
  beforeEach(async () => { await clearTestDB(); });

  // ── GET /api/orders ──────────────────────────────────────────────────────

  describe('GET /api/orders', () => {
    it('debe devolver 200 y array vacío cuando no hay pedidos', async () => {
      const res = await request(app).get('/api/orders');
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload).to.be.an('array').that.is.empty;
    });
  });

  // ── POST /api/orders ─────────────────────────────────────────────────────

  describe('POST /api/orders', () => {
    it('debe crear un pedido válido y devolver 201', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const customerId = userRes.body.payload._id;

      const res = await request(app).post('/api/orders').send(makeOrderBody(customerId));
      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload.order).to.have.property('_id');
      expect(res.body.payload.order.status).to.equal('created');
      expect(res.body.payload.order.total).to.equal(1199.98);
      expect(res.body.payload).to.have.property('shippingCost');
    });

    it('debe devolver 400 si el array de items está vacío', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const customerId = userRes.body.payload._id;

      const res = await request(app).post('/api/orders').send({
        customer: customerId, items: [], deliveryAddress: 'Av. Test 123'
      });
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('ORDER_EMPTY_ITEMS');
    });

    it('debe devolver 400 si faltan campos obligatorios', async () => {
      const res = await request(app).post('/api/orders').send({ customer: '000000000000000000000000' });
      expect(res.status).to.equal(400);
      expect(res.body.status).to.equal('error');
      expect(res.body).to.have.property('code');
    });

    it('debe devolver 403 si el customer es un repartidor', async () => {
      const driverRes = await request(app).post('/api/users').send(VALID_DRIVER);
      const driverId = driverRes.body.payload._id;

      const res = await request(app).post('/api/orders').send(makeOrderBody(driverId));
      expect(res.status).to.equal(403);
      expect(res.body.code).to.equal('ORDER_DRIVER_FORBIDDEN');
    });

    it('debe devolver 404 si el customer no existe', async () => {
      const res = await request(app).post('/api/orders').send(makeOrderBody('000000000000000000000000'));
      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal('USER_NOT_FOUND');
    });
  });

  // ── GET /api/orders/:oid ─────────────────────────────────────────────────

  describe('GET /api/orders/:oid', () => {
    it('debe devolver 200 con el pedido encontrado', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const orderRes = await request(app).post('/api/orders').send(makeOrderBody(userRes.body.payload._id));
      const oid = orderRes.body.payload.order._id;

      const res = await request(app).get(`/api/orders/${oid}`);
      expect(res.status).to.equal(200);
      expect(res.body.payload._id).to.equal(oid);
      expect(res.body.payload).to.have.property('items');
      expect(res.body.payload).to.have.property('total');
    });

    it('debe devolver 404 si el pedido no existe', async () => {
      const res = await request(app).get('/api/orders/000000000000000000000000');
      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal('ORDER_NOT_FOUND');
    });
  });

  // ── PATCH /api/orders/:oid/status ────────────────────────────────────────

  describe('PATCH /api/orders/:oid/status', () => {
    it('debe actualizar el estado del pedido correctamente', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const orderRes = await request(app).post('/api/orders').send(makeOrderBody(userRes.body.payload._id));
      const oid = orderRes.body.payload.order._id;

      const res = await request(app).patch(`/api/orders/${oid}/status`).send({ status: 'in_transit' });
      expect(res.status).to.equal(200);
      expect(res.body.payload.status).to.equal('in_transit');
    });

    it('debe devolver 400 si no se envía el campo status', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const orderRes = await request(app).post('/api/orders').send(makeOrderBody(userRes.body.payload._id));
      const oid = orderRes.body.payload.order._id;

      const res = await request(app).patch(`/api/orders/${oid}/status`).send({});
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('ORDER_MISSING_STATUS');
    });

    it('debe devolver 409 si el pedido ya fue entregado', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const orderRes = await request(app).post('/api/orders').send(makeOrderBody(userRes.body.payload._id));
      const oid = orderRes.body.payload.order._id;

      await request(app).patch(`/api/orders/${oid}/status`).send({ status: 'delivered' });
      const res = await request(app).patch(`/api/orders/${oid}/status`).send({ status: 'in_transit' });
      expect(res.status).to.equal(409);
      expect(res.body.code).to.equal('ORDER_ALREADY_DELIVERED');
    });
  });
});
