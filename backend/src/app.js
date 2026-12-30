import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { apiLimiter } from './middlewares/rateLimit.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';
import { authRoutes } from './routes/authRoutes.js';
import { publicRoutes, adminCatalogRoutes } from './routes/catalogRoutes.js';
import { orderRoutes, adminOrderRoutes } from './routes/orderRoutes.js';
import { reservationRoutes, adminReservationRoutes } from './routes/reservationRoutes.js';
import { reviewRoutes, adminReviewRoutes } from './routes/reviewRoutes.js';
import { adminStatsRoutes } from './routes/statsRoutes.js';
import { adminDeliveryRoutes, deliveryRoutes } from './routes/deliveryRoutes.js';

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "img-src": ["'self'", "data:", "blob:", "https://commons.wikimedia.org", "https://upload.wikimedia.org", "https://i.pinimg.com", "https://*.tile.openstreetmap.org", "https://tile.openstreetmap.org", "https://unpkg.com"],
      "script-src": ["'self'"],
      "style-src": ["'self'", "https:", "'unsafe-inline'"],
      "connect-src": ["'self'", "https://*.tile.openstreetmap.org", "https://tile.openstreetmap.org"],
    },
  },
}));
const allowedOrigins = env.FRONTEND_ORIGIN.split(',').map(s => s.trim()).filter(Boolean);
const defaultProdOrigins = [
  'https://saveurs-afrique.vercel.app',
  'https://afrique-saveurs.vercel.app',
  'http://localhost:5173',
  'http://localhost:4173',
];
for (const o of defaultProdOrigins) { if (!allowedOrigins.includes(o)) allowedOrigins.push(o); }
app.use(cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    const ok = allowedOrigins.includes(origin)
      || /^https:\/\/saveurs-afrique[a-z0-9-]*\.vercel\.app$/.test(origin)
      || /^https:\/\/afrique-saveurs[a-z0-9-]*\.vercel\.app$/.test(origin);
    if (ok) return cb(null, true);
    return cb(Object.assign(new Error('Origin not allowed by CORS'), { status: 403 }));
  },
  credentials: true,
}));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api', publicRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/reviews', reviewRoutes);

app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin', adminCatalogRoutes);
app.use('/api/admin/reservations', adminReservationRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/admin/stats', adminStatsRoutes);
app.use('/api/admin/delivery', adminDeliveryRoutes);
app.use('/api/delivery', deliveryRoutes);

app.use(notFound);
app.use(errorHandler);
