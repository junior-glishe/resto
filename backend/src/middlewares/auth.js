import { verifyAccessToken } from '../utils/jwt.js';
import { HttpError } from '../utils/httpError.js';
import { prisma } from '../config/prisma.js';

export async function requireAuth(req, _res, next) {
  const token = req.cookies?.access_token;
  if (!token) return next(new HttpError(401, 'Authentification requise.'));
  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, username: true, role: true, isActive: true } });
    if (!user || !user.isActive) return next(new HttpError(401, 'Session invalide.'));
    req.user = user;
    next();
  } catch {
    next(new HttpError(401, 'Session invalide.'));
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new HttpError(401, 'Authentification requise.'));
    if (!roles.includes(req.user.role)) return next(new HttpError(403, 'Accès refusé.'));
    next();
  };
}
