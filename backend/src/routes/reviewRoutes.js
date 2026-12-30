import { Router } from 'express';
import * as c from '../controllers/reviewController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { createReviewSchema, listReviewsSchema, reviewIdSchema } from '../validators/reviewSchemas.js';

export const reviewRoutes = Router();
reviewRoutes.get('/', validate(listReviewsSchema), c.listForDish);
reviewRoutes.post('/', validate(createReviewSchema), c.create);

export const adminReviewRoutes = Router();
adminReviewRoutes.use(requireAuth, requireRole('ADMIN'));
adminReviewRoutes.get('/', c.list);
adminReviewRoutes.delete('/:id', validate(reviewIdSchema), c.remove);
