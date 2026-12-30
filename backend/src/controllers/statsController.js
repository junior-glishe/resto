import { asyncHandler } from '../utils/asyncHandler.js';
import { getDashboard } from '../services/statsService.js';
export const dashboard = asyncHandler(async (_req, res) => res.json(await getDashboard()));
