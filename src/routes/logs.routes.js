import { Router } from 'express';
import { testLogger } from '../controllers/logger.controller.js';

const router = Router();

// GET /api/logs/test — genera logs en todos los niveles para verificar la configuración
router.get('/test', testLogger);

export default router;
