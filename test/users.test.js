/**
 * test/users.test.js
 * Tests funcionales para /api/users — incluye paginación (Módulo 8)
 */

import { expect } from 'chai';
import request from 'supertest';
import { app, connectTestDB, disconnectTestDB, clearTestDB } from './helpers/setup.js';

const makeUser = (suffix = '') => ({
  firstName: 'Franco',
  lastName:  'Test',
  email:     `franco.test${suffix}@shipnow.com`,
  password:  'MiPassword123',
  role:      'customer'
});

const VALID_USER = makeUser();

describe('👤 Users — /api/users', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });
  beforeEach(async () => { await clearTestDB(); });

  // ── GET /api/users ──────────────────────────────────────────────────────

  describe('GET /api/users', () => {
    it('debe devolver status 200 y docs vacío cuando no hay usuarios', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
      expect(res.body.docs).to.be.an('array').that.is.empty;
    });

    it('debe devolver los usuarios existentes con metadata de paginación', async () => {
      await request(app).post('/api/users').send(VALID_USER);
      const res = await request(app).get('/api/users');
      expect(res.status).to.equal(200);
      expect(res.body.docs).to.have.length(1);
      expect(res.body.docs[0]).to.have.property('firstName', 'Franco');
      expect(res.body.docs[0]).to.not.have.property('password');
      // Metadata de paginación
      expect(res.body).to.have.property('total', 1);
      expect(res.body).to.have.property('page',  1);
      expect(res.body).to.have.property('limit');
      expect(res.body).to.have.property('totalPages');
      expect(res.body).to.have.property('hasNextPage', false);
      expect(res.body).to.have.property('hasPrevPage', false);
    });

    it('debe paginar correctamente con ?page=1&limit=2', async () => {
      // Crear 3 usuarios
      await request(app).post('/api/users').send(makeUser('1'));
      await request(app).post('/api/users').send(makeUser('2'));
      await request(app).post('/api/users').send(makeUser('3'));

      const page1 = await request(app).get('/api/users?page=1&limit=2');
      expect(page1.status).to.equal(200);
      expect(page1.body.docs).to.have.length(2);
      expect(page1.body.total).to.equal(3);
      expect(page1.body.hasNextPage).to.equal(true);
      expect(page1.body.hasPrevPage).to.equal(false);

      const page2 = await request(app).get('/api/users?page=2&limit=2');
      expect(page2.body.docs).to.have.length(1);
      expect(page2.body.hasNextPage).to.equal(false);
      expect(page2.body.hasPrevPage).to.equal(true);
    });

    it('no debe superar el límite máximo de paginación', async () => {
      const res = await request(app).get('/api/users?limit=99999');
      expect(res.status).to.equal(200);
      expect(res.body.limit).to.be.at.most(100);
    });
  });

  // ── POST /api/users ─────────────────────────────────────────────────────

  describe('POST /api/users', () => {
    it('debe crear un usuario válido y devolver 201', async () => {
      const res = await request(app).post('/api/users').send(VALID_USER);
      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.user).to.have.property('_id');
      expect(res.body.user).to.have.property('email', VALID_USER.email);
      expect(res.body.user).to.have.property('role', 'customer');
      expect(res.body.user).to.not.have.property('password');
    });

    it('debe devolver 400 si faltan campos obligatorios', async () => {
      const res = await request(app).post('/api/users').send({ firstName: 'Solo' });
      expect(res.status).to.equal(400);
      expect(res.body.status).to.equal('error');
      expect(res.body.code).to.equal('USER_MISSING_FIELDS');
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
    it('debe devolver el usuario por ID', async () => {
      const created = await request(app).post('/api/users').send(VALID_USER);
      const id = created.body.user._id;
      const res = await request(app).get(`/api/users/${id}`);
      expect(res.status).to.equal(200);
      expect(res.body.user).to.have.property('_id', id);
    });

    it('debe devolver 404 si el ID no existe', async () => {
      const res = await request(app).get('/api/users/000000000000000000000000');
      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal('USER_NOT_FOUND');
    });
  });

  // ── DELETE /api/users/:uid ──────────────────────────────────────────────

  describe('DELETE /api/users/:uid', () => {
    it('debe eliminar el usuario y devolver 200', async () => {
      const created = await request(app).post('/api/users').send(VALID_USER);
      const id = created.body.user._id;
      const res = await request(app).delete(`/api/users/${id}`);
      expect(res.status).to.equal(200);
      expect(res.body.status).to.equal('success');
    });

    it('debe devolver 404 al intentar eliminar un usuario inexistente', async () => {
      const res = await request(app).delete('/api/users/000000000000000000000000');
      expect(res.status).to.equal(404);
    });
  });
});
