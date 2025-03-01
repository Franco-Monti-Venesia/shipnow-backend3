import { Router } from 'express';
import { getAll, getById, create, remove } from '../controllers/user.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:uid', getById);
router.post('/', create);
router.delete('/:uid', remove);

export default router;
