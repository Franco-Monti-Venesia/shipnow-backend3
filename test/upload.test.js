/**
 * test/upload.test.js
 * Tests funcionales para endpoints de carga de archivos (Módulo 7)
 */

import { expect } from 'chai';
import request from 'supertest';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { app, connectTestDB, disconnectTestDB, clearTestDB } from './helpers/setup.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Crear archivos de prueba en memoria
const FIXTURES_DIR = path.join(__dirname, 'fixtures');

const VALID_USER = {
  firstName: 'Franco', lastName: 'Upload',
  email: 'upload@shipnow.com', password: 'Pass123', role: 'customer'
};

const VALID_CUSTOMER = {
  firstName: 'Cliente', lastName: 'Order',
  email: 'cliente.order@shipnow.com', password: 'Pass123', role: 'customer'
};

describe('📁 Uploads — /api/users/:uid/documents y /api/orders/:oid/voucher', () => {

  before(async () => {
    await connectTestDB();
    // Crear carpeta de fixtures si no existe
    if (!fs.existsSync(FIXTURES_DIR)) fs.mkdirSync(FIXTURES_DIR, { recursive: true });

    // Crear un archivo JPG de prueba (1x1 pixel JPEG mínimo válido)
    const jpegBuffer = Buffer.from([
      0xFF,0xD8,0xFF,0xE0,0x00,0x10,0x4A,0x46,0x49,0x46,0x00,0x01,
      0x01,0x00,0x00,0x01,0x00,0x01,0x00,0x00,0xFF,0xDB,0x00,0x43,
      0x00,0x08,0x06,0x06,0x07,0x06,0x05,0x08,0x07,0x07,0x07,0x09,
      0x09,0x08,0x0A,0x0C,0x14,0x0D,0x0C,0x0B,0x0B,0x0C,0x19,0x12,
      0x13,0x0F,0x14,0x1D,0x1A,0x1F,0x1E,0x1D,0x1A,0x1C,0x1C,0x20,
      0x24,0x2E,0x27,0x20,0x22,0x2C,0x23,0x1C,0x1C,0x28,0x37,0x29,
      0x2C,0x30,0x31,0x34,0x34,0x34,0x1F,0x27,0x39,0x3D,0x38,0x32,
      0x3C,0x2E,0x33,0x34,0x32,0xFF,0xC0,0x00,0x0B,0x08,0x00,0x01,
      0x00,0x01,0x01,0x01,0x11,0x00,0xFF,0xC4,0x00,0x1F,0x00,0x00,
      0x01,0x05,0x01,0x01,0x01,0x01,0x01,0x01,0x00,0x00,0x00,0x00,
      0x00,0x00,0x00,0x00,0x01,0x02,0x03,0x04,0x05,0x06,0x07,0x08,
      0x09,0x0A,0x0B,0xFF,0xC4,0x00,0xB5,0x10,0x00,0x02,0x01,0x03,
      0x03,0x02,0x04,0x03,0x05,0x05,0x04,0x04,0x00,0x00,0x01,0x7D,
      0x01,0x02,0x03,0x00,0x04,0x11,0x05,0x12,0x21,0x31,0x41,0x06,
      0x13,0x51,0x61,0x07,0x22,0x71,0x14,0x32,0x81,0x91,0xA1,0x08,
      0x23,0x42,0xB1,0xC1,0x15,0x52,0xD1,0xF0,0x24,0x33,0x62,0x72,
      0x82,0x09,0x0A,0x16,0x17,0x18,0x19,0x1A,0x25,0x26,0x27,0x28,
      0xFF,0xDA,0x00,0x08,0x01,0x01,0x00,0x00,0x3F,0x00,0xFB,0xD0,
      0xFF,0xD9
    ]);
    fs.writeFileSync(path.join(FIXTURES_DIR, 'test-image.jpg'), jpegBuffer);

    // Crear un archivo de texto (tipo NO permitido)
    fs.writeFileSync(path.join(FIXTURES_DIR, 'test-invalid.txt'), 'archivo de prueba no permitido');
  });

  after(async () => {
    await disconnectTestDB();
    // Limpiar fixtures
    if (fs.existsSync(FIXTURES_DIR)) fs.rmSync(FIXTURES_DIR, { recursive: true });
  });

  beforeEach(async () => { await clearTestDB(); });

  // ── POST /api/users/:uid/documents ────────────────────────────────────────

  describe('POST /api/users/:uid/documents', () => {

    it('debe subir un documento válido y devolver 201 con metadatos', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_USER);
      const uid = userRes.body.payload._id;

      const res = await request(app)
        .post(`/api/users/${uid}/documents`)
        .attach('document', path.join(FIXTURES_DIR, 'test-image.jpg'))
        .field('docType', 'dni');

      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload).to.have.property('document');
      expect(res.body.payload.document).to.have.property('originalName');
      expect(res.body.payload.document).to.have.property('generatedName');
      expect(res.body.payload.document).to.have.property('mimetype', 'image/jpeg');
      expect(res.body.payload.document).to.have.property('docType', 'dni');
      expect(res.body.payload).to.have.property('totalDocs', 1);
    });

    it('debe devolver 400 si no se envía ningún archivo', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_USER);
      const uid = userRes.body.payload._id;

      const res = await request(app)
        .post(`/api/users/${uid}/documents`)
        .field('docType', 'dni');

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('FILE_REQUIRED');
    });

    it('debe devolver 400 si el tipo de archivo no está permitido', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_USER);
      const uid = userRes.body.payload._id;

      const res = await request(app)
        .post(`/api/users/${uid}/documents`)
        .attach('document', path.join(FIXTURES_DIR, 'test-invalid.txt'))
        .field('docType', 'dni');

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('FILE_TYPE_INVALID');
      expect(res.body.details).to.have.property('received');
    });

    it('debe devolver 400 si el docType es inválido', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_USER);
      const uid = userRes.body.payload._id;

      const res = await request(app)
        .post(`/api/users/${uid}/documents`)
        .attach('document', path.join(FIXTURES_DIR, 'test-image.jpg'))
        .field('docType', 'pasaporte');

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('DOCUMENT_TYPE_INVALID');
      expect(res.body.details).to.have.property('received', 'pasaporte');
    });

    it('debe devolver 404 si el usuario no existe', async () => {
      const res = await request(app)
        .post('/api/users/000000000000000000000000/documents')
        .attach('document', path.join(FIXTURES_DIR, 'test-image.jpg'))
        .field('docType', 'dni');

      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal('USER_NOT_FOUND');
    });

    it('debe permitir subir múltiples documentos al mismo usuario', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_USER);
      const uid = userRes.body.payload._id;

      await request(app)
        .post(`/api/users/${uid}/documents`)
        .attach('document', path.join(FIXTURES_DIR, 'test-image.jpg'))
        .field('docType', 'dni');

      const res = await request(app)
        .post(`/api/users/${uid}/documents`)
        .attach('document', path.join(FIXTURES_DIR, 'test-image.jpg'))
        .field('docType', 'licencia');

      expect(res.status).to.equal(201);
      expect(res.body.payload.totalDocs).to.equal(2);
    });
  });

  // ── POST /api/orders/:oid/voucher ─────────────────────────────────────────

  describe('POST /api/orders/:oid/voucher', () => {

    it('debe subir un comprobante válido y devolver 201', async () => {
      // Crear usuario y pedido
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const cid = userRes.body.payload._id;
      const orderRes = await request(app).post('/api/orders').send({
        customer: cid,
        items: [{ name: 'Producto', quantity: 1, price: 100 }],
        deliveryAddress: 'Av. Test 123'
      });
      const oid = orderRes.body.payload.order._id;

      const res = await request(app)
        .post(`/api/orders/${oid}/voucher`)
        .attach('voucher', path.join(FIXTURES_DIR, 'test-image.jpg'));

      expect(res.status).to.equal(201);
      expect(res.body.status).to.equal('success');
      expect(res.body.payload).to.have.property('voucher');
      expect(res.body.payload.voucher).to.have.property('originalName');
      expect(res.body.payload.voucher).to.have.property('mimetype', 'image/jpeg');
      expect(res.body.payload).to.have.property('orderId', oid);
    });

    it('debe devolver 400 si no se envía ningún archivo', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const orderRes = await request(app).post('/api/orders').send({
        customer: userRes.body.payload._id,
        items: [{ name: 'Producto', quantity: 1, price: 100 }],
        deliveryAddress: 'Av. Test 123'
      });
      const oid = orderRes.body.payload.order._id;

      const res = await request(app).post(`/api/orders/${oid}/voucher`);
      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('FILE_REQUIRED');
    });

    it('debe devolver 400 si el tipo de archivo no está permitido', async () => {
      const userRes = await request(app).post('/api/users').send(VALID_CUSTOMER);
      const orderRes = await request(app).post('/api/orders').send({
        customer: userRes.body.payload._id,
        items: [{ name: 'Producto', quantity: 1, price: 100 }],
        deliveryAddress: 'Av. Test 123'
      });
      const oid = orderRes.body.payload.order._id;

      const res = await request(app)
        .post(`/api/orders/${oid}/voucher`)
        .attach('voucher', path.join(FIXTURES_DIR, 'test-invalid.txt'));

      expect(res.status).to.equal(400);
      expect(res.body.code).to.equal('FILE_TYPE_INVALID');
    });

    it('debe devolver 404 si el pedido no existe', async () => {
      const res = await request(app)
        .post('/api/orders/000000000000000000000000/voucher')
        .attach('voucher', path.join(FIXTURES_DIR, 'test-image.jpg'));

      expect(res.status).to.equal(404);
      expect(res.body.code).to.equal('ORDER_NOT_FOUND');
    });
  });
});
