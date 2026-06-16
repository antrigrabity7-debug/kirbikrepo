import { Router } from 'express';
import { getPublicBanners } from '../controllers/banner.controller.js';

const router = Router();

// === PUBLIC ROUTES ===
router.get('/', getPublicBanners);

export { router as bannerRoutes };
