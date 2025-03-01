import { Router } from 'express';
import { getAll, getById, create, update, remove } from '../controllers/product.controller.js';

const router = Router();

router.get('/', getAll);
router.get('/:pid', getById);
router.post('/', create);
router.put('/:pid', update);
router.delete('/:pid', remove);

export default router;
