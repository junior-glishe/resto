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

export const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: true,
    directives: {
      "img-src": ["'self'", "data:", "https://commons.wikimedia.org", "https://upload.wikimedia.org", "https://i.pinimg.com"],
    },
  },
}));
const allowedOrigins = env.FRONTEND_ORIGIN.split(',').map(s => s.trim()).filter(Boolean);
const defaultProdOrigins = ['https://saveurs-afrique.vercel.app'];
for (const o of defaultProdOrigins) { if (!allowedOrigins.includes(o)) allowedOrigins.push(o); }
app.use(cors({
  origin(origin, cb) {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    return cb(new Error('Origin not allowed by CORS'));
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

app.use(notFound);
app.use(errorHandler);
