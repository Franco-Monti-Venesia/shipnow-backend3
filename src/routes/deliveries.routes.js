import { Router } from 'express';
import { getAll, getById, create, updateStatus, remove } from '../controllers/delivery.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:did', getById);
router.post('/', create);
router.patch('/:did/status', updateStatus);
router.delete('/:did', remove);

export default router;
