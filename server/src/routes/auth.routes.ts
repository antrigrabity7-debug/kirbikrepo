import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, logout, refresh, getProfile, updateProfile, changePassword } from '../controllers/auth.controller.js';
import { verifyAccessToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post(
  '/register',
  authLimiter,
  validate([
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ]),
  register
);

router.post(
  '/login',
  authLimiter,
  validate([
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ]),
  login
);

router.post('/logout', verifyAccessToken, logout);
router.post('/refresh', refresh);

router.get('/profile', verifyAccessToken, getProfile);
router.put('/profile', verifyAccessToken, updateProfile);
router.put(
  '/change-password',
  verifyAccessToken,
  validate([
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ]),
  changePassword
);

export { router as authRoutes };
