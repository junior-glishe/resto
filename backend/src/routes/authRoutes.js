import { Router } from 'express';
import * as c from '../controllers/authController.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema, changePasswordSchema } from '../validators/authSchemas.js';
import { requireAuth } from '../middlewares/auth.js';
import { authLimiter } from '../middlewares/rateLimit.js';

export const authRoutes = Router();
authRoutes.post('/login', authLimiter, validate(loginSchema), c.login);
authRoutes.post('/refresh', c.refresh);
authRoutes.post('/logout', c.logout);
authRoutes.get('/me', requireAuth, c.me);
authRoutes.post('/change-password', requireAuth, validate(changePasswordSchema), c.changePassword);
