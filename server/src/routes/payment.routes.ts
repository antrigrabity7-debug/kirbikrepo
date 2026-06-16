import { Router } from 'express';
import { createOrder, verifyPayment } from '../controllers/payment.controller.js';
import { verifyAccessToken } from '../middleware/auth.js';

const router = Router();

router.use(verifyAccessToken);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);

export { router as paymentRoutes };
