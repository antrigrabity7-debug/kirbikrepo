import { Router } from 'express';
import { getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller.js';
import { verifyAccessToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);
router.post('/', verifyAccessToken, requireRole('ADMIN'), createCategory);
router.put('/:id', verifyAccessToken, requireRole('ADMIN'), updateCategory);
router.delete('/:id', verifyAccessToken, requireRole('ADMIN'), deleteCategory);

export { router as categoryRoutes };
