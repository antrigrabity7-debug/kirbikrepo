import { Router } from 'express';
import { getOrders, getOrderById, addToLibrary } from '../controllers/order.controller.js';
import { verifyAccessToken } from '../middleware/auth.js';

const router = Router();

router.use(verifyAccessToken);
router.get('/', getOrders);
router.post('/add-to-library', addToLibrary);
router.get('/:id', getOrderById);

export { router as orderRoutes };

