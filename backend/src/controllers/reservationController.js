import { asyncHandler } from '../utils/asyncHandler.js';
import * as s from '../services/reservationService.js';
export const create = asyncHandler(async (req, res) => res.status(201).json({ item: await s.createReservation(req.validated.body) }));
export const list = asyncHandler(async (req, res) => res.json({ items: await s.listReservations(req.query.status) }));
export const updateStatus = asyncHandler(async (req, res) => res.json({ item: await s.updateReservationStatus(req.validated.params.id, req.validated.body.status) }));
export const remove = asyncHandler(async (req, res) => { await s.deleteReservation(req.validated.params.id); res.status(204).end(); });
