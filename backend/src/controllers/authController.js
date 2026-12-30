import { asyncHandler } from '../utils/asyncHandler.js';
import * as auth from '../services/authService.js';

export const login = asyncHandler(async (req, res) => {
  const result = await auth.login({ ...req.validated.body, ipAddress: req.ip, userAgent: req.get('user-agent') });
  auth.setAuthCookies(res, result.accessToken, result.refreshToken);
  res.json({ user: result.user });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const refresh = asyncHandler(async (req, res) => {
  const result = await auth.refreshSession(req.cookies?.refresh_token);
  auth.setAuthCookies(res, result.accessToken, result.refreshToken);
  res.json({ user: result.user });
});

export const logout = asyncHandler(async (req, res) => {
  await auth.logout(req.cookies?.refresh_token);
  auth.clearAuthCookies(res);
  res.status(204).end();
});

export const changePassword = asyncHandler(async (req, res) => {
  await auth.changePassword(req.user.id, req.validated.body);
  auth.clearAuthCookies(res);
  res.status(204).end();
});
