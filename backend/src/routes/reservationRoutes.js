import { Router } from 'express';
import * as c from '../controllers/reservationController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { createReservationSchema, updateReservationSchema, idSchema } from '../validators/reservationSchemas.js';

export const reservationRoutes = Router();
reservationRoutes.post('/', validate(createReservationSchema), c.create);

export const adminReservationRoutes = Router();
adminReservationRoutes.use(requireAuth, requireRole('ADMIN'));
adminReservationRoutes.get('/', c.list);
adminReservationRoutes.patch('/:id/status', validate(updateReservationSchema), c.updateStatus);
adminReservationRoutes.delete('/:id', validate(idSchema), c.remove);
