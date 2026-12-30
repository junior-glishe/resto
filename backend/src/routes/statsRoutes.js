import { Router } from 'express';
import { dashboard } from '../controllers/statsController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
export const adminStatsRoutes = Router();
adminStatsRoutes.get('/dashboard', requireAuth, requireRole('ADMIN'), dashboard);
