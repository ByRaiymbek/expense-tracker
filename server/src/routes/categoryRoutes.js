import { Router } from 'express';
import * as controller from '../controllers/categoryController.js';
import { checkId, categoryBody } from '../middleware/validate.js';

const router = Router();
router.get('/', controller.list);
router.get('/:id', checkId, controller.getOne);
router.post('/', categoryBody, controller.create);
router.put('/:id', checkId, categoryBody, controller.update);
router.delete('/:id', checkId, controller.remove);
export default router;
