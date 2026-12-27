import { Router } from 'express';
import * as controller from '../controllers/expenseController.js';
import { checkId, expenseBody, pagination } from '../middleware/validate.js';

const router = Router();
router.get('/', pagination, controller.list);
router.get('/:id', checkId, controller.getOne);
router.post('/', expenseBody, controller.create);
router.put('/:id', checkId, expenseBody, controller.update);
router.delete('/:id', checkId, controller.remove);
export default router;
