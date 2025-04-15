import mockRepository from '../repositories/mock.repository.js';
import { generateMockData } from '../utils/mock.generator.js';
import { Errors } from '../errors/app.error.js';
import logger from '../config/logger.js';

const MAX_PREVIEW = 100;
const MAX_SEED    = 50;

const validateCount = (count, max) => {
  const parsed = parseInt(count);
  if (isNaN(parsed) || parsed <= 0) {
    logger.warning(`Mock: parámetro count inválido recibido: '${count}'`);
    throw Errors.mockInvalidCount(count);
  }
  if (parsed > max) {
    logger.warning(`Mock: count ${parsed} supera el límite de ${max}`);
    throw Errors.mockCountTooHigh(max);
  }
  return parsed;
};

class MockService {
  async previewMocks(count = 10) {
    const parsed = validateCount(count, MAX_PREVIEW);
    logger.debug(`Mock preview generado: ${parsed} registros (sin guardar en DB)`);
    return generateMockData(parsed);
  }

  async seedDatabase(count = 10) {
    const parsed = validateCount(count, MAX_SEED);
    try {
      logger.info(`Mock seed iniciado: ${parsed} registros completos`);
      const result = await mockRepository.insertFullDataset(parsed);
      logger.info(`Mock seed completado: ${JSON.stringify(result.inserted)}`);
      return result;
    } catch (err) {
      logger.error(`Mock seed falló: ${err.message}`);
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async seedUsers(count = 10) {
    const parsed = validateCount(count, MAX_PREVIEW);
    try {
      const users = await mockRepository.insertUsers(parsed);
      logger.info(`Mock: ${users.length} usuarios insertados`);
      return { inserted: { users: users.length } };
    } catch (err) {
      logger.error(`Mock seedUsers falló: ${err.message}`);
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async seedDrivers(count = 5) {
    const parsed = validateCount(count, MAX_PREVIEW);
    try {
      const drivers = await mockRepository.insertDrivers(parsed);
      logger.info(`Mock: ${drivers.length} repartidores insertados`);
      return { inserted: { drivers: drivers.length } };
    } catch (err) {
      logger.error(`Mock seedDrivers falló: ${err.message}`);
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async seedProducts(count = 10) {
    const parsed = validateCount(count, MAX_PREVIEW);
    try {
      const products = await mockRepository.insertProducts(parsed);
      logger.info(`Mock: ${products.length} productos insertados`);
      return { inserted: { products: products.length } };
    } catch (err) {
      logger.error(`Mock seedProducts falló: ${err.message}`);
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async clearDatabase() {
    const result = await mockRepository.clearAll();
    logger.info(`Mock clear: base de datos limpiada — ${JSON.stringify(result.deleted)}`);
    return result;
  }
}

export default new MockService();
