import { Router } from 'express';
import {
  register,
  adminSetup,
  login,
  logout,
  getMe,
  verifyEmail,
  resendVerification,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimit.js';
import {
  registerValidator,
  adminSetupValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  verifyEmailValidator,
} from '../validators/authValidators.js';

const router = Router();

router.post('/register', authLimiter, registerValidator, handleValidation, register);
router.post('/admin-setup', authLimiter, adminSetupValidator, handleValidation, adminSetup);
router.post('/login', authLimiter, loginValidator, handleValidation, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.post('/verify-email', verifyEmailValidator, handleValidation, verifyEmail);
router.post('/resend-verification', protect, resendVerification);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, handleValidation, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidator, handleValidation, resetPassword);

export default router;
