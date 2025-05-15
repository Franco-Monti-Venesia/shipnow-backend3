/**
 * test/helpers/setup.js
 * Configura el entorno de testing: variables de entorno, conexión a MongoDB
 * y exporta la app Express lista para Supertest (sin abrir puerto).
 */

import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Cargar .env.test antes de importar cualquier módulo del proyecto
config({ path: resolve(__dirname, '../../.env.test') });

// Importar app DESPUÉS de cargar las variables de entorno
const { default: app } = await import('../../src/app.js');

/**
 * Conecta a la base de datos de testing.
 * Usar en beforeAll o before de cada suite.
 */
export const connectTestDB = async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/shipnow_test');
  }
};

/**
 * Desconecta de la base de datos.
 * Usar en afterAll o after de cada suite.
 */
export const disconnectTestDB = async () => {
  await mongoose.disconnect();
};

/**
 * Limpia todas las colecciones de la DB de testing.
 * Usar en beforeEach para garantizar tests aislados.
 */
export const clearTestDB = async () => {
  const collections = mongoose.connection.collections;
  await Promise.all(Object.values(collections).map(col => col.deleteMany({})));
};

export { app };
