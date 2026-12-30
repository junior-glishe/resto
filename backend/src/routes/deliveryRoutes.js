import { Router } from 'express';
import * as c from '../controllers/deliveryController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { createDeliveryUserSchema, toggleDeliveryUserSchema, updateDeliveryUserSchema, assignOrderSchema, locationSchema, codeParamSchema, idParamSchema, deliveryStatusSchema } from '../validators/deliverySchemas.js';

export const adminDeliveryRoutes = Router();
adminDeliveryRoutes.use(requireAuth, requireRole('ADMIN'));
adminDeliveryRoutes.get('/users', c.listUsers);
adminDeliveryRoutes.post('/users', validate(createDeliveryUserSchema), c.createUser);
adminDeliveryRoutes.patch('/users/:id', validate(toggleDeliveryUserSchema), c.toggleUser);
adminDeliveryRoutes.put('/users/:id', validate(updateDeliveryUserSchema), c.updateUser);
adminDeliveryRoutes.patch('/orders/:id/assign', validate(assignOrderSchema), c.assignOrder);

export const deliveryRoutes = Router();
// Public tracking location (no auth)
deliveryRoutes.get('/orders/code/:code/location', validate(codeParamSchema), c.publicLocation);

// Delivery user routes
deliveryRoutes.use(requireAuth, requireRole('DELIVERY'));
deliveryRoutes.get('/orders', c.myOrders);
deliveryRoutes.get('/orders/:id', validate(idParamSchema), c.myOrder);
deliveryRoutes.patch('/orders/:id/status', validate(deliveryStatusSchema), c.updateMyOrderStatus);
deliveryRoutes.post('/orders/:id/location', validate(locationSchema), c.pushLocation);
