import mockService from '../services/mock.service.js';

// GET /api/mocks?count=10
// Devuelve datos simulados SIN guardar en DB — útil para ver la estructura
export const previewMocks = async (req, res) => {
  try {
    const { count = 10 } = req.query;
    const data = await mockService.previewMocks(count);
    res.json({
      status: 'success',
      message: 'Datos simulados generados (no guardados en DB)',
      payload: data
    });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

// POST /api/mocks/seed?count=10
// Inserta el dataset completo con relaciones reales en MongoDB
export const seedDatabase = async (req, res) => {
  try {
    const { count = 10 } = req.query;
    const result = await mockService.seedDatabase(count);
    res.status(201).json({
      status: 'success',
      message: 'Dataset de prueba insertado en MongoDB con relaciones correctas',
      payload: result
    });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

// POST /api/mocks/seed/users?count=10
export const seedUsers = async (req, res) => {
  try {
    const { count = 10 } = req.query;
    const result = await mockService.seedUsers(count);
    res.status(201).json({ status: 'success', message: 'Usuarios insertados', payload: result });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

// POST /api/mocks/seed/drivers?count=5
export const seedDrivers = async (req, res) => {
  try {
    const { count = 5 } = req.query;
    const result = await mockService.seedDrivers(count);
    res.status(201).json({ status: 'success', message: 'Repartidores insertados', payload: result });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

// POST /api/mocks/seed/products?count=10
export const seedProducts = async (req, res) => {
  try {
    const { count = 10 } = req.query;
    const result = await mockService.seedProducts(count);
    res.status(201).json({ status: 'success', message: 'Productos insertados', payload: result });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

// DELETE /api/mocks/clear
// Limpia todos los datos de la DB (útil para resetear entre pruebas)
export const clearDatabase = async (req, res) => {
  try {
    const result = await mockService.clearDatabase();
    res.json({
      status: 'success',
      message: 'Base de datos limpiada correctamente',
      payload: result
    });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};
