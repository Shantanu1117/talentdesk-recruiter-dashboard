import { Router } from 'express';
import {
  changePassword,
  forgotPassword,
  getMe,
  login,
  register,
  resetPassword,
  updateProfile
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { handleValidation } from '../middleware/validate.js';
import {
  changePasswordValidator,
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
  updateProfileValidator
} from '../validators/authValidator.js';

const router = Router();

router.post('/register', authLimiter, registerValidator, handleValidation, register);
router.post('/login', authLimiter, loginValidator, handleValidation, login);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, handleValidation, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidator, handleValidation, resetPassword);

router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfileValidator, handleValidation, updateProfile);
router.put('/change-password', authenticate, changePasswordValidator, handleValidation, changePassword);

export default router;
