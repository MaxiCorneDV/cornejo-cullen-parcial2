import { Router } from 'express';
import { register, login, getProfile, updateProfile } from '../controllers/authController.js';
import {
  validateRegister,
  validateLogin,
  validateUpdateProfile
} from '../middlewares/validationMiddleware.js';
import { verifyToken } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, validateUpdateProfile, updateProfile);

export default router;
