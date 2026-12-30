import { env } from '../config/env.js';

export function notFound(_req, res) {
  res.status(404).json({ message: 'Ressource introuvable.' });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const payload = { message: status >= 500 ? 'Erreur interne du serveur.' : err.message };
  if (err.details) payload.details = err.details;
  if (!env.isProd && status >= 500) payload.debug = err.message;
  if (status >= 500) console.error(err);
  res.status(status).json(payload);
}
