import { Router } from 'express';
import { exchangeRate } from '../controllers/externalController.js';

const router = Router();
router.get('/rate', exchangeRate);
export default router;
