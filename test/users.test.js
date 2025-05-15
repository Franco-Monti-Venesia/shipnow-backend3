/**
 * test/users.test.js
 * Tests funcionales para /api/users
 */

import { expect } from 'chai';
import request from 'supertest';
import { app, connectTestDB, disconnectTestDB, clearTestDB } from './helpers/setup.js';

const VALID_USER = {
  firstName: 'Franco',
  lastName:  'Test',
  email:     'franco.test@shipnow.com',
  password:  'MiPassword123',
  role:      'customer'
};

describe('👤 Users — /api/users', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });
  beforeEach(async () => { await clearTestDB(); });

  // ── GET /api/users ──────────────────────────────────────────────────────

  describe('GET /api/users', () => {
    it('debe devolver status 200 y un array vacío cuando no hay usuarios', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload).to.be.an('array').that.is.empty;
    });

    it('debe devolver los usuarios existentes', async () => {
      // Crear usuario primero
      await request(app).post('/api/users').send(VALID_USER);
      const res = await request(app).get('/api/users');
      expect(res.status).to.equal(200);
      expect(res.body.payload).to.have.length(1);
      expect(res.body.payload[0]).to.have.property('firstName', 'Franco');
      expect(res.body.payload[0]).to.not.have.property('password'); // contraseña no expuesta
    });
  });

  // ── POST /api/users ─────────────────────────────────────────────────────

  describe('POST /api/users', () => {
    it('debe crear un usuario válido y devolver 201', async () => {
      const res = await request(app).post('/api/users').send(VALID_USER);
      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload).to.have.property('_id');
      expect(res.body.payload).to.have.property('email', VALID_USER.email);
      expect(res.body.payload).to.have.property('role', 'customer');
      expect(res.body.payload).to.not.have.property('password');
    });

    it('debe devolver 400 si faltan campos obligatorios', async () => {
      const res = await request(app).post('/api/users').send({ firstName: 'Solo', lastName: 'Nombre' });
      expect(res.status).to.equal(400);
      expect(res.body.status).to.equal('error');
      expect(res.body.code).to.equal('USER_MISSING_FIELDS');
      expect(res.body).to.have.property('message');
    });

    it('debe devolver 409 si el email ya existe', async () => {
      await request(app).post('/api/users').send(VALID_USER);
      const res = await request(app).post('/api/users').send(VALID_USER);
      expect(res.status).to.equal(409);
      expect(res.body.code).to.equal('USER_ALREADY_EXISTS');
    });

    it('debe devolver 403 si se intenta crear usuario con rol admin', async () => {
      const res = await request(app).post('/api/users').send({ ...VALID_USER, role: 'admin' });
      expect(res.status).to.equal(403);
      expect(res.body.code).to.equal('USER_ADMIN_FORBIDDEN');
    });
  });

  // ── GET /api/users/:uid ─────────────────────────────────────────────────

  describe('GET /api/users/:uid', () => {
    it('debe devolver 200 con el usuario encontrado', async () => {
      const created = await request(app).post('/api/users').send(VALID_USER);
      const uid = created.body.payload._id;
      const res = await request(app).get(`/api/users/${uid}`);
      expect(res.status).to.equal(200);
      expect(res.body.payload._id).to.equal(uid);
    });

    it('debe devolver 404 si el ID no existe', async () => {
      const res = await request(app).get('/api/users/000000000000000000000000');
      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal('USER_NOT_FOUND');
    });

    it('debe devolver 400 si el ID tiene formato inválido', async () => {
      const res = await request(app).get('/api/users/id-invalido');
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('INVALID_ID');
    });
  });

  // ── DELETE /api/users/:uid ──────────────────────────────────────────────

  describe('DELETE /api/users/:uid', () => {
    it('debe eliminar el usuario y devolver 200', async () => {
      const created = await request(app).post('/api/users').send(VALID_USER);
      const uid = created.body.payload._id;
      const res = await request(app).delete(`/api/users/${uid}`);
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
    });

    it('debe devolver 404 si el usuario no existe', async () => {
      const res = await request(app).delete('/api/users/000000000000000000000000');
      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal('USER_NOT_FOUND');
    });
  });
});
