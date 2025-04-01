import mockService from '../services/mock.service.js';

export const previewMocks = async (req, res, next) => {
  try {
    const { count = 10 } = req.query;
    const data = await mockService.previewMocks(count);
    res.json({ status: 'success', message: 'Datos simulados generados (no guardados en DB)', payload: data });
  } catch (err) { next(err); }
};

export const seedDatabase = async (req, res, next) => {
  try {
    const { count = 10 } = req.query;
    const result = await mockService.seedDatabase(count);
    res.status(201).json({ status: 'success', message: 'Dataset insertado en MongoDB con relaciones correctas', payload: result });
  } catch (err) { next(err); }
};

export const seedUsers = async (req, res, next) => {
  try {
    const { count = 10 } = req.query;
    const result = await mockService.seedUsers(count);
    res.status(201).json({ status: 'success', message: 'Usuarios insertados', payload: result });
  } catch (err) { next(err); }
};

export const seedDrivers = async (req, res, next) => {
  try {
    const { count = 5 } = req.query;
    const result = await mockService.seedDrivers(count);
    res.status(201).json({ status: 'success', message: 'Repartidores insertados', payload: result });
  } catch (err) { next(err); }
};

export const seedProducts = async (req, res, next) => {
  try {
    const { count = 10 } = req.query;
    const result = await mockService.seedProducts(count);
    res.status(201).json({ status: 'success', message: 'Productos insertados', payload: result });
  } catch (err) { next(err); }
};

export const clearDatabase = async (req, res, next) => {
  try {
    const result = await mockService.clearDatabase();
    res.json({ status: 'success', message: 'Base de datos limpiada correctamente', payload: result });
  } catch (err) { next(err); }
};
