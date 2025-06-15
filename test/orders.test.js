/**
 * test/orders.test.js
 * Tests funcionales para /api/orders — incluye paginación y filtros (Módulo 8)
 */

import { expect } from 'chai';
import request from 'supertest';
import { app, connectTestDB, disconnectTestDB, clearTestDB } from './helpers/setup.js';

let customerId;

const VALID_ORDER = () => ({
  customer: customerId,
  items: [{ name: 'Laptop', price: 1200, quantity: 1 }],
  deliveryAddress: 'Av. Siempreviva 742, Rosario'
});

describe('📦 Orders — /api/orders', () => {

  before(async () => {
    await connectTestDB();
    const userRes = await request(app).post('/api/users').send({
      firstName: 'Franco', lastName: 'Test',
      email: 'order.tester@shipnow.com', password: 'Pass123', role: 'customer'
    });
    customerId = userRes.body.user._id;
  });

  after(async ()  => { await disconnectTestDB(); });
  beforeEach(async () => {
    const cols = ['orders'];
    const mongoose = (await import('mongoose')).default;
    for (const c of cols) {
      if (mongoose.connection.collections[c]) await mongoose.connection.collections[c].deleteMany({});
    }
  });

  // ── GET /api/orders ─────────────────────────────────────────────────────

  describe('GET /api/orders', () => {
    it('debe devolver docs vacío con metadata de paginación', async () => {
      const res = await request(app).get('/api/orders');
      expect(res.status).to.equal(200);
      expect(res.body.docs).to.be.an('array').that.is.empty;
      expect(res.body).to.have.property('total', 0);
      expect(res.body).to.have.property('page', 1);
    });

    it('debe paginar correctamente con ?page=1&limit=1', async () => {
      await request(app).post('/api/orders').send(VALID_ORDER());
      await request(app).post('/api/orders').send(VALID_ORDER());

      const res = await request(app).get('/api/orders?page=1&limit=1');
      expect(res.status).to.equal(200);
      expect(res.body.docs).to.have.length(1);
      expect(res.body.total).to.equal(2);
      expect(res.body.hasNextPage).to.equal(true);
    });

    it('debe filtrar por status', async () => {
      await request(app).post('/api/orders').send(VALID_ORDER());
      const res = await request(app).get('/api/orders?status=created');
      expect(res.status).to.equal(200);
      res.body.docs.forEach(o => expect(o.status).to.equal('created'));
    });
  });

  // ── POST /api/orders ────────────────────────────────────────────────────

  describe('POST /api/orders', () => {
    it('debe crear un pedido válido y devolver 201', async () => {
      const res = await request(app).post('/api/orders').send(VALID_ORDER());
      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.order).to.have.property('_id');
      expect(res.body.order).to.have.property('status', 'created');
    });

    it('debe devolver 400 si faltan campos obligatorios', async () => {
      const res = await request(app).post('/api/orders').send({ customer: customerId });
      expect(res.status).to.equal(400);
    });

    it('debe devolver 400 si items está vacío', async () => {
      const res = await request(app).post('/api/orders').send({ ...VALID_ORDER(), items: [] });
      expect(res.status).to.equal(400);
    });
  });

  // ── PATCH /api/orders/:oid/status ───────────────────────────────────────

  describe('PATCH /api/orders/:oid/status', () => {
    it('debe actualizar el status del pedido', async () => {
      const created = await request(app).post('/api/orders').send(VALID_ORDER());
      const id = created.body.order._id;
      const res = await request(app).patch(`/api/orders/${id}/status`).send({ status: 'in_transit' });
      expect(res.status).to.equal(200);
      expect(res.body.order.status).to.equal('in_transit');
    });
  });

  // ── DELETE /api/orders/:oid ─────────────────────────────────────────────

  describe('DELETE /api/orders/:oid', () => {
    it('debe eliminar el pedido y devolver 200', async () => {
      const created = await request(app).post('/api/orders').send(VALID_ORDER());
      const id = created.body.order._id;
      const res = await request(app).delete(`/api/orders/${id}`);
      expect(res.status).to.equal(200);
    });
  });
});
