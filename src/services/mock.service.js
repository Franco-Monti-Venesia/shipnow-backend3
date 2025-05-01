import mockRepository from '../repositories/mock.repository.js';
import { generateMockData } from '../utils/mock.generator.js';
import { Errors } from '../errors/app.error.js';
import logger from '../config/logger.js';

const MAX_PREVIEW = 100;
const MAX_SEED = 50;

const validateCount = (count, max) => {
  const parsed = parseInt(count);
  if (isNaN(parsed) || parsed <= 0) { logger.warning(`Mock: count inválido '${count}'`); throw Errors.mockInvalidCount(count); }
  if (parsed > max) { logger.warning(`Mock: count ${parsed} supera límite ${max}`); throw Errors.mockCountTooHigh(max); }
  return parsed;
};

class MockService {
  async previewMocks(count = 10) { const p = validateCount(count, MAX_PREVIEW); logger.debug(`Mock preview: ${p} registros`); return generateMockData(p); }
  async seedDatabase(count = 10) {
    const p = validateCount(count, MAX_SEED);
    try { logger.info(`Mock seed iniciado: ${p}`); const r = await mockRepository.insertFullDataset(p); logger.info(`Mock seed OK: ${JSON.stringify(r.inserted)}`); return r; }
    catch (err) { logger.error(`Mock seed falló: ${err.message}`); throw Errors.mockDbInsertFailed(err.message); }
  }
  async seedUsers(count = 10) { const p = validateCount(count, MAX_PREVIEW); try { const u = await mockRepository.insertUsers(p); logger.info(`Mock: ${u.length} usuarios`); return { inserted: { users: u.length } }; } catch (err) { throw Errors.mockDbInsertFailed(err.message); } }
  async seedDrivers(count = 5) { const p = validateCount(count, MAX_PREVIEW); try { const d = await mockRepository.insertDrivers(p); logger.info(`Mock: ${d.length} drivers`); return { inserted: { drivers: d.length } }; } catch (err) { throw Errors.mockDbInsertFailed(err.message); } }
  async seedProducts(count = 10) { const p = validateCount(count, MAX_PREVIEW); try { const pr = await mockRepository.insertProducts(p); logger.info(`Mock: ${pr.length} productos`); return { inserted: { products: pr.length } }; } catch (err) { throw Errors.mockDbInsertFailed(err.message); } }
  async clearDatabase() { const r = await mockRepository.clearAll(); logger.info(`Mock clear: ${JSON.stringify(r.deleted)}`); return r; }
}
export const mockService = new MockService();
