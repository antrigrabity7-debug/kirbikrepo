import { Router } from 'express';
import { getWishlist, addToWishlist, removeFromWishlist } from '../controllers/wishlist.controller.js';
import { verifyAccessToken } from '../middleware/auth.js';

const router = Router();

router.use(verifyAccessToken);
router.get('/', getWishlist);
router.post('/', addToWishlist);
router.delete('/:bookId', removeFromWishlist);

export { router as wishlistRoutes };
