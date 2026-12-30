import { Router } from 'express';
import * as c from '../controllers/orderController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { createOrderSchema, listOrdersSchema, getOrderSchema, trackOrdersSchema, updateStatusSchema, orderIdSchema } from '../validators/orderSchemas.js';

export const orderRoutes = Router();
orderRoutes.post('/', validate(createOrderSchema), c.create);
orderRoutes.get('/track', validate(trackOrdersSchema), c.trackByPhone);
orderRoutes.get('/code/:code', validate(getOrderSchema), c.getByCode);

export const adminOrderRoutes = Router();
adminOrderRoutes.use(requireAuth, requireRole('ADMIN'));
adminOrderRoutes.get('/', validate(listOrdersSchema), c.list);
adminOrderRoutes.patch('/:id/status', validate(updateStatusSchema), c.updateStatus);
adminOrderRoutes.delete('/:id', validate(orderIdSchema), c.remove);
