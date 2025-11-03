import { Router } from 'express';
import { publicController } from '../controllers/public.controller';

const router = Router();

// Public routes (no authentication required)
router.get('/product/:id', publicController.getProduct.bind(publicController));
router.post('/quote-request', publicController.submitQuoteRequest.bind(publicController));

export default router;
