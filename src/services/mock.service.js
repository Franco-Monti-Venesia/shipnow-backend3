import mockRepository from '../repositories/mock.repository.js';
import { generateMockData } from '../utils/mock.generator.js';
import { Errors } from '../errors/app.error.js';

const MAX_PREVIEW = 100;
const MAX_SEED    = 50;

const validateCount = (count, max) => {
  const parsed = parseInt(count);
  if (isNaN(parsed) || parsed <= 0) throw Errors.mockInvalidCount(count);
  if (parsed > max) throw Errors.mockCountTooHigh(max);
  return parsed;
};

class MockService {
  async previewMocks(count = 10) {
    const parsed = validateCount(count, MAX_PREVIEW);
    return generateMockData(parsed);
  }

  async seedDatabase(count = 10) {
    const parsed = validateCount(count, MAX_SEED);
    try {
      return await mockRepository.insertFullDataset(parsed);
    } catch (err) {
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async seedUsers(count = 10) {
    const parsed = validateCount(count, MAX_PREVIEW);
    try {
      const users = await mockRepository.insertUsers(parsed);
      return { inserted: { users: users.length } };
    } catch (err) {
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async seedDrivers(count = 5) {
    const parsed = validateCount(count, MAX_PREVIEW);
    try {
      const drivers = await mockRepository.insertDrivers(parsed);
      return { inserted: { drivers: drivers.length } };
    } catch (err) {
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async seedProducts(count = 10) {
    const parsed = validateCount(count, MAX_PREVIEW);
    try {
      const products = await mockRepository.insertProducts(parsed);
      return { inserted: { products: products.length } };
    } catch (err) {
      throw Errors.mockDbInsertFailed(err.message);
    }
  }

  async clearDatabase() {
    return mockRepository.clearAll();
  }
}

export default new MockService();
