/**
 * test/health.test.js
 * Tests funcionales para GET /api/health — Módulo 8
 */

import { expect } from 'chai';
import request from 'supertest';
import { app, connectTestDB, disconnectTestDB } from './helpers/setup.js';

describe('🏥 Health — /api/health', () => {

  before(async () => { await connectTestDB(); });
  after(async ()  => { await disconnectTestDB(); });

  describe('GET /api/health', () => {
    it('debe devolver status 200 con la DB conectada', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).to.equal(200);
      expect(res.body).to.have.property('status', 'ok');
    });

    it('debe devolver los campos requeridos sin información sensible', async () => {
      const res = await request(app).get('/api/health');
      expect(res.body).to.have.property('status');
      expect(res.body).to.have.property('env');
      expect(res.body).to.have.property('uptime');
      expect(res.body).to.have.property('timestamp');
      expect(res.body).to.have.property('services');
      expect(res.body.services).to.have.property('database');

      // No debe exponer URIs, secrets ni paths internos
      const bodyStr = JSON.stringify(res.body);
      expect(bodyStr).to.not.include('mongodb://');
      expect(bodyStr).to.not.include('secret');
      expect(bodyStr).to.not.include('password');
    });

    it('el timestamp debe ser una fecha ISO válida', async () => {
      const res = await request(app).get('/api/health');
      const ts = new Date(res.body.timestamp);
      expect(ts.toString()).to.not.equal('Invalid Date');
    });

    it('el uptime debe tener formato de segundos', async () => {
      const res = await request(app).get('/api/health');
      expect(res.body.uptime).to.match(/^\d+s$/);
    });

    it('el campo env debe ser un entorno válido', async () => {
      const res = await request(app).get('/api/health');
      expect(['development', 'test', 'production']).to.include(res.body.env);
    });

    it('services.database debe estar conectado', async () => {
      const res = await request(app).get('/api/health');
      expect(res.body.services.database).to.equal('connected');
    });
  });
});
