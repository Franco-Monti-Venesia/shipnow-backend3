/**
 * test/mocks-logger-swagger.test.js
 * Tests funcionales para /api/mocks, /api/logs y /api/docs
 */

import { expect } from 'chai';
import request from 'supertest';
import { app, connectTestDB, disconnectTestDB, clearTestDB } from './helpers/setup.js';

describe('🧪 Mocks — /api/mocks', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });
  beforeEach(async () => { await clearTestDB(); });

  // ── GET /api/mocks ───────────────────────────────────────────────────────

  describe('GET /api/mocks (preview sin guardar en DB)', () => {
    it('debe devolver 200 con estructura de datos simulados', async () => {
      const res = await request(app).get('/api/mocks?count=3');
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload).to.have.property('users').that.is.an('array').with.length(3);
      expect(res.body.payload).to.have.property('drivers').that.is.an('array');
      expect(res.body.payload).to.have.property('products').that.is.an('array');
      expect(res.body.payload).to.have.property('orders').that.is.an('array');
      expect(res.body.payload).to.have.property('deliveries').that.is.an('array');
    });

    it('debe devolver 400 si count es un texto inválido', async () => {
      const res = await request(app).get('/api/mocks?count=abc');
      expect(res.status).to.equal(400);
      expect(res.body.status).to.equal('error');
      expect(res.body.code).to.equal('MOCK_INVALID_COUNT');
      expect(res.body.details).to.have.property('received', 'abc');
    });

    it('debe devolver 400 si count es negativo', async () => {
      const res = await request(app).get('/api/mocks?count=-5');
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('MOCK_INVALID_COUNT');
    });

    it('debe devolver 400 si count es cero', async () => {
      const res = await request(app).get('/api/mocks?count=0');
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('MOCK_INVALID_COUNT');
    });

    it('debe devolver 400 si count supera el límite (>100)', async () => {
      const res = await request(app).get('/api/mocks?count=999');
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('MOCK_COUNT_TOO_HIGH');
      expect(res.body.details).to.have.property('max', 100);
    });

    it('los datos simulados no deben guardarse en DB', async () => {
      await request(app).get('/api/mocks?count=5');
      const usersRes = await request(app).get('/api/users');
      expect(usersRes.body.payload).to.be.empty;
    });
  });

  // ── POST /api/mocks/seed ─────────────────────────────────────────────────

  describe('POST /api/mocks/seed (inserta en DB)', () => {
    it('debe insertar dataset completo y devolver 201 con conteo correcto', async () => {
      const res = await request(app).post('/api/mocks/seed?count=3');
      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload.inserted).to.have.property('customers', 3);
      expect(res.body.payload.inserted).to.have.property('orders', 3);
      expect(res.body.payload.inserted).to.have.property('deliveries', 3);
    });

    it('los datos deben quedar realmente en MongoDB', async () => {
      await request(app).post('/api/mocks/seed?count=3');
      const usersRes  = await request(app).get('/api/users');
      const ordersRes = await request(app).get('/api/orders');
      expect(usersRes.body.payload.length).to.be.greaterThan(0);
      expect(ordersRes.body.payload.length).to.equal(3);
    });

    it('debe devolver 400 si count supera el límite de seed (>50)', async () => {
      const res = await request(app).post('/api/mocks/seed?count=999');
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('MOCK_COUNT_TOO_HIGH');
      expect(res.body.details).to.have.property('max', 50);
    });
  });

  // ── POST /api/mocks/seed/users ───────────────────────────────────────────

  describe('POST /api/mocks/seed/users', () => {
    it('debe insertar usuarios y devolver 201', async () => {
      const res = await request(app).post('/api/mocks/seed/users?count=4');
      expect(res.status).to.equal(201);
      expect(res.body.payload.inserted.users).to.equal(4);
    });
  });

  // ── DELETE /api/mocks/clear ──────────────────────────────────────────────

  describe('DELETE /api/mocks/clear', () => {
    it('debe limpiar la DB y devolver 200 con conteo de eliminados', async () => {
      await request(app).post('/api/mocks/seed?count=3');
      const res = await request(app).delete('/api/mocks/clear');
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload.deleted).to.have.property('users');
      expect(res.body.payload.deleted).to.have.property('orders');
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════

describe('📋 Logger — /api/logs', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });

  describe('GET /api/logs/test', () => {
    it('debe devolver 200 con los 6 niveles de log en la respuesta', async () => {
      const res = await request(app).get('/api/logs/test');
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.niveles).to.be.an('array').with.length(6);
      expect(res.body.niveles).to.include.members(['debug','http','info','warning','error','fatal']);
      expect(res.body).to.have.property('archivos');
      expect(res.body).to.have.property('nota');
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════

describe('📖 Swagger — /api/docs', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });

  describe('GET /api/docs', () => {
    it('debe responder 200 y servir la UI de Swagger (HTML)', async () => {
      const res = await request(app).get('/api/docs/');
      expect(res.status).to.equal(200);
      expect(res.headers['content-type']).to.include('text/html');
    });
  });

  describe('GET /api/docs.json', () => {
    it('debe devolver el spec OpenAPI en JSON con los tags correctos', async () => {
      const res = await request(app).get('/api/docs.json');
      expect(res.status).to.equal(200);
      expect(res.body).to.have.property('openapi', '3.0.0');
      expect(res.body.info.title).to.equal('ShipNow API');
      const tagNames = res.body.tags.map(t => t.name);
      expect(tagNames).to.include.members(['Users','Orders','Deliveries','Mocks','Logger']);
      expect(res.body.components.schemas).to.have.property('ErrorResponse');
      expect(res.body.components.schemas).to.have.property('User');
    });
  });
});

// ═══════════════════════════════════════════════════════════════════════════

describe('🚫 Ruta inexistente', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });

  it('debe devolver 404 con formato de error estándar', async () => {
    const res = await request(app).get('/api/ruta-que-no-existe');
    expect(res.status).to.equal(404);
    expect(res.body.status).to.equal('error');
    expect(res.body.code).to.equal('ROUTE_NOT_FOUND');
    expect(res.body).to.have.property('message');
  });
});
