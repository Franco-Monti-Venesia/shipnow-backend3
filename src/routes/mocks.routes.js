import { Router } from 'express';
import {
  previewMocks,
  seedDatabase,
  seedUsers,
  seedDrivers,
  seedProducts,
  clearDatabase
} from '../controllers/mock.controller.js';

const router = Router();

// Solo devuelve datos simulados (sin guardar en DB)
router.get('/', previewMocks);

// Inserta dataset completo con relaciones en MongoDB
router.post('/seed', seedDatabase);

// Inserta entidades individuales
router.post('/seed/users', seedUsers);
router.post('/seed/drivers', seedDrivers);
router.post('/seed/products', seedProducts);

// Limpia todos los datos de la DB
router.delete('/clear', clearDatabase);

export default router;
