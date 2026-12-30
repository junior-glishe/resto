import { Router } from 'express';
import * as c from '../controllers/catalogController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { createCategorySchema, updateCategorySchema, createDishSchema, updateDishSchema, dishIdSchema, createBannerSchema, updateBannerSchema, updateSettingsSchema } from '../validators/catalogSchemas.js';

export const publicRoutes = Router();
publicRoutes.get('/catalog', c.publicCatalog);

export const adminCatalogRoutes = Router();
adminCatalogRoutes.use(requireAuth, requireRole('ADMIN'));
adminCatalogRoutes.get('/categories', c.listCategories);
adminCatalogRoutes.get('/dishes', c.listDishes);
adminCatalogRoutes.post('/categories', validate(createCategorySchema), c.createCategory);
adminCatalogRoutes.put('/categories/:id', validate(updateCategorySchema), c.updateCategory);
adminCatalogRoutes.delete('/categories/:id', validate(dishIdSchema), c.deleteCategory);
adminCatalogRoutes.post('/dishes', validate(createDishSchema), c.createDish);
adminCatalogRoutes.put('/dishes/:id', validate(updateDishSchema), c.updateDish);
adminCatalogRoutes.delete('/dishes/:id', validate(dishIdSchema), c.deleteDish);
adminCatalogRoutes.get('/banners', c.listBanners);
adminCatalogRoutes.post('/banners', validate(createBannerSchema), c.createBanner);
adminCatalogRoutes.put('/banners/:id', validate(updateBannerSchema), c.updateBanner);
adminCatalogRoutes.delete('/banners/:id', validate(dishIdSchema), c.deleteBanner);
adminCatalogRoutes.get('/settings', c.getSettings);
adminCatalogRoutes.put('/settings', validate(updateSettingsSchema), c.updateSettings);
