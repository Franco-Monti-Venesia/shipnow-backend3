import mockRepository from '../repositories/mock.repository.js';
import { generateMockData } from '../utils/mock.generator.js';

class MockService {

  // Solo devuelve datos simulados — NO guarda en DB
  async previewMocks(count = 10) {
    const parsed = parseInt(count);
    if (isNaN(parsed) || parsed < 1 || parsed > 100)
      throw { status: 400, message: 'El parámetro count debe ser un número entre 1 y 100' };

    return generateMockData(parsed);
  }

  // Inserta el dataset completo con relaciones reales en MongoDB
  async seedDatabase(count = 10) {
    const parsed = parseInt(count);
    if (isNaN(parsed) || parsed < 1 || parsed > 50)
      throw { status: 400, message: 'El parámetro count debe ser un número entre 1 y 50' };

    return mockRepository.insertFullDataset(parsed);
  }

  // Solo usuarios
  async seedUsers(count = 10) {
    const parsed = parseInt(count);
    if (isNaN(parsed) || parsed < 1 || parsed > 100)
      throw { status: 400, message: 'count debe ser entre 1 y 100' };
    const users = await mockRepository.insertUsers(parsed);
    return { inserted: { users: users.length } };
  }

  // Solo repartidores
  async seedDrivers(count = 5) {
    const parsed = parseInt(count);
    if (isNaN(parsed) || parsed < 1 || parsed > 100)
      throw { status: 400, message: 'count debe ser entre 1 y 100' };
    const drivers = await mockRepository.insertDrivers(parsed);
    return { inserted: { drivers: drivers.length } };
  }

  // Solo productos
  async seedProducts(count = 10) {
    const parsed = parseInt(count);
    if (isNaN(parsed) || parsed < 1 || parsed > 100)
      throw { status: 400, message: 'count debe ser entre 1 y 100' };
    const products = await mockRepository.insertProducts(parsed);
    return { inserted: { products: products.length } };
  }

  // Limpia todos los datos
  async clearDatabase() {
    return mockRepository.clearAll();
  }
}

export default new MockService();
