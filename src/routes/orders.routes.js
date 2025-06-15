import { Router } from 'express';
import { getAll, getById, create, updateStatus, remove } from '../controllers/order.controller.js';
import { paginate } from '../middlewares/paginate.js';

const router = Router();

router.get('/',            paginate, getAll);
router.get('/:oid',        getById);
router.post('/',           create);
router.patch('/:oid/status', updateStatus);
router.delete('/:oid',     remove);

export default router;
