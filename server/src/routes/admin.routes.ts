import { Router } from 'express';
import { verifyAccessToken, requireRole } from '../middleware/auth.js';
import {
  upload,
  adminGetBooks,
  adminCreateBook,
  adminUpdateBook,
  adminDeleteBook,
  adminGetUsers,
  adminDeleteUser,
  adminGetOrders,
  adminGetCoupons,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminDeleteCoupon,
  adminAnalytics,
} from '../controllers/admin.controller.js';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller.js';
import {
  adminGetBanners,
  adminCreateBanner,
  adminUpdateBanner,
  adminDeleteBanner,
  adminReorderBanners,
} from '../controllers/banner.controller.js';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(verifyAccessToken, requireRole('ADMIN'));

// Books
router.get('/books', adminGetBooks);
router.post('/books', upload.fields([{ name: 'cover', maxCount: 1 }, { name: 'cover2', maxCount: 1 }, { name: 'cover3', maxCount: 1 }, { name: 'pdf', maxCount: 1 }]), adminCreateBook);
router.put('/books/:id', upload.fields([{ name: 'cover', maxCount: 1 }, { name: 'cover2', maxCount: 1 }, { name: 'cover3', maxCount: 1 }, { name: 'pdf', maxCount: 1 }]), adminUpdateBook);
router.delete('/books/:id', adminDeleteBook);

// Categories
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Users
router.get('/users', adminGetUsers);
router.delete('/users/:id', adminDeleteUser);

// Orders
router.get('/orders', adminGetOrders);

// Coupons
router.get('/coupons', adminGetCoupons);
router.post('/coupons', adminCreateCoupon);
router.put('/coupons/:id', adminUpdateCoupon);
router.delete('/coupons/:id', adminDeleteCoupon);

// Analytics
router.get('/analytics', adminAnalytics);

// Banners
router.get('/banners', adminGetBanners);
router.post('/banners', upload.single('image'), adminCreateBanner);
router.put('/banners/reorder', adminReorderBanners);
router.put('/banners/:id', upload.single('image'), adminUpdateBanner);
router.delete('/banners/:id', adminDeleteBanner);

export { router as adminRoutes };
