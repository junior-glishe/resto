import crypto from 'node:crypto';
import { prisma } from '../config/prisma.js';
import { hashPassword, verifyPassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { HttpError } from '../utils/httpError.js';
import { env } from '../config/env.js';

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const refreshMs = () => {
  const m = /^(\d+)([mhd])$/.exec(env.JWT_REFRESH_EXPIRES_IN);
  if (!m) return 7 * 24 * 3600 * 1000;
  const n = Number(m[1]);
  return { m: 60000, h: 3600000, d: 86400000 }[m[2]] * n;
};

export async function ensureDefaultAdmin() {
  const existing = await prisma.user.findFirst();
  if (existing) return;
  await prisma.user.create({
    data: {
      username: env.ADMIN_DEFAULT_USERNAME.trim().toLowerCase(),
      passwordHash: await hashPassword(env.ADMIN_DEFAULT_PASSWORD),
      role: 'ADMIN',
    },
  });
  console.log(`[auth] admin par défaut créé: ${env.ADMIN_DEFAULT_USERNAME} (changez le mot de passe)`);
}

function cookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.COOKIE_SAME_SITE,
    path: '/',
    maxAge: maxAgeMs,
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('access_token', accessToken, cookieOptions(15 * 60 * 1000));
  res.cookie('refresh_token', refreshToken, cookieOptions(refreshMs()));
}
export function clearAuthCookies(res) {
  res.clearCookie('access_token', { path: '/' });
  res.clearCookie('refresh_token', { path: '/' });
}

export async function login({ username, password, ipAddress, userAgent }) {
  const user = await prisma.user.findUnique({ where: { username: username.trim().toLowerCase() } });
  if (!user || !user.isActive) throw new HttpError(401, 'Identifiants invalides.');
  const ok = await verifyPassword(user.passwordHash, password);
  if (!ok) throw new HttpError(401, 'Identifiants invalides.');

  const sid = crypto.randomUUID();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, sid);
  await prisma.session.create({
    data: { id: sid, userId: user.id, refreshTokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + refreshMs()), ipAddress, userAgent },
  });
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  return { user: { id: user.id, username: user.username, role: user.role }, accessToken, refreshToken };
}

export async function refreshSession(refreshToken) {
  if (!refreshToken) throw new HttpError(401, 'Session expirée.');
  let payload;
  try { payload = verifyRefreshToken(refreshToken); } catch { throw new HttpError(401, 'Session expirée.'); }
  const session = await prisma.session.findUnique({ where: { id: payload.sid }, include: { user: true } });
  if (!session || session.revokedAt || session.expiresAt < new Date()) throw new HttpError(401, 'Session expirée.');
  if (session.refreshTokenHash !== hashToken(refreshToken)) throw new HttpError(401, 'Session invalide.');
  if (!session.user.isActive) throw new HttpError(401, 'Compte désactivé.');

  const accessToken = signAccessToken(session.user);
  const nextRefresh = signRefreshToken(session.user, session.id);
  await prisma.session.update({ where: { id: session.id }, data: { refreshTokenHash: hashToken(nextRefresh), expiresAt: new Date(Date.now() + refreshMs()) } });
  return { user: { id: session.user.id, username: session.user.username, role: session.user.role }, accessToken, refreshToken: nextRefresh };
}

export async function logout(refreshToken) {
  if (!refreshToken) return;
  try {
    const payload = verifyRefreshToken(refreshToken);
    await prisma.session.updateMany({ where: { id: payload.sid, revokedAt: null }, data: { revokedAt: new Date() } });
  } catch { /* noop */ }
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new HttpError(404, 'Utilisateur introuvable.');
  const ok = await verifyPassword(user.passwordHash, currentPassword);
  if (!ok) throw new HttpError(400, 'Mot de passe actuel incorrect.');
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(newPassword) } }),
    prisma.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
}
