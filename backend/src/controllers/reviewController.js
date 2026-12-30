import { asyncHandler } from '../utils/asyncHandler.js';
import * as s from '../services/reviewService.js';
export const create = asyncHandler(async (req, res) => res.status(201).json({ item: await s.createReview(req.validated.body) }));
export const listForDish = asyncHandler(async (req, res) => res.json(await s.listPublicReviews(req.validated.query.dishId)));
export const list = asyncHandler(async (_req, res) => res.json({ items: await s.listReviews() }));
export const remove = asyncHandler(async (req, res) => { await s.deleteReview(req.validated.params.id); res.status(204).end(); });
