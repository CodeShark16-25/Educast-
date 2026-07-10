import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';
import { loginValidation } from '../validators/authValidator.js';

const router = Router();

router.post('/login', loginValidation, authController.login);
router.post('/logout', authenticate, authController.logout);
router.post('/force-logout', authController.forceLogoutAll);
router.get('/me', authenticate, authController.getMe);

export default router;
