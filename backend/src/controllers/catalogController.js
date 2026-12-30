import { asyncHandler } from '../utils/asyncHandler.js';
import * as catalog from '../services/catalogService.js';

export const publicCatalog = asyncHandler(async (_req, res) => res.json(await catalog.listPublicCatalog()));
export const listDishes = asyncHandler(async (_req, res) => res.json({ items: await catalog.listDishes() }));
export const listCategories = asyncHandler(async (_req, res) => res.json({ items: await catalog.listCategories() }));
export const createCategory = asyncHandler(async (req, res) => res.status(201).json({ item: await catalog.createCategory(req.validated.body) }));
export const updateCategory = asyncHandler(async (req, res) => res.json({ item: await catalog.updateCategory(req.validated.params.id, req.validated.body) }));
export const deleteCategory = asyncHandler(async (req, res) => { await catalog.deleteCategory(req.validated.params.id); res.status(204).end(); });

export const createDish = asyncHandler(async (req, res) => res.status(201).json({ item: await catalog.createDish(req.validated.body) }));
export const updateDish = asyncHandler(async (req, res) => res.json({ item: await catalog.updateDish(req.validated.params.id, req.validated.body) }));
export const deleteDish = asyncHandler(async (req, res) => { await catalog.deleteDish(req.validated.params.id); res.status(204).end(); });

export const listBanners = asyncHandler(async (_req, res) => res.json({ items: await catalog.listBanners() }));
export const createBanner = asyncHandler(async (req, res) => res.status(201).json({ item: await catalog.createBanner(req.validated.body) }));
export const updateBanner = asyncHandler(async (req, res) => res.json({ item: await catalog.updateBanner(req.validated.params.id, req.validated.body) }));
export const deleteBanner = asyncHandler(async (req, res) => { await catalog.deleteBanner(req.validated.params.id); res.status(204).end(); });

export const getSettings = asyncHandler(async (_req, res) => res.json({ item: await catalog.getSettings() }));
export const updateSettings = asyncHandler(async (req, res) => res.json({ item: await catalog.updateSettings(req.validated.body) }));
