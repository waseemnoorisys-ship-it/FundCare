import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { env } from './src/config/env.js';
import { getDBStatus } from './src/config/db.js';
import { getRedisStatus } from './src/config/redis.js';
import { AppError } from './src/shared/errors/AppError.js';
import { errorHandler } from './src/shared/errors/errorHandler.js';
import authRoutes from './src/modules/auth/auth.routes.js';
import patientRoutes from './src/modules/patients/patients.routes.js';
import documentRoutes from './src/modules/documents/documents.routes.js';
import campaignRoutes from './src/modules/campaigns/campaigns.routes.js';
import donationRoutes from './src/modules/donations/donations.routes.js';
import notificationRoutes from './src/modules/notifications/notifications.routes.js';
import paymentRoutes from './src/modules/payments/payments.routes.js';
import adminRoutes from './src/modules/admin/admin.routes.js';

export const app = express();

// Security Headers (SEC-01) - allow cross-origin resource access for public media/uploads
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Strict CORS (SEC-01)
const allowedOrigins = env.CLIENT_URLS.split(',').map(url => url.trim());
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new AppError('CORS origin rejected', 403, 'CORS_ERROR'));
    }
  },
  credentials: true
}));

// Body Parsing
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Static Document & Image Uploads
app.use('/uploads', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Access-Control-Allow-Origin', '*');
  next();
}, express.static(path.resolve('storage', 'documents')));

// Middleware to silently drop foreign socket.io requests
app.use((req, res, next) => {
  if (req.path.startsWith('/socket.io')) {
    return res.status(204).end();
  }
  next();
});

// Request HTTP logging (development only)
if (env.NODE_ENV !== 'test') {
  app.use(morgan('short'));
}

// System Health Route
app.get('/api/v1/health', (req, res) => {
  const db = getDBStatus();
  const redis = getRedisStatus();
  const isHealthy = db.status === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    timestamp: new Date().toISOString(),
    services: {
      database: db,
      redis: redis
    }
  });
});

// Mount Domain Modules (Section 10 API List)
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/patients', patientRoutes);
app.use('/api/v1/documents', documentRoutes);
app.use('/api/v1/campaigns', campaignRoutes);
app.use('/api/v1/donations', donationRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/admin', adminRoutes);

// 404 Route Handler
app.use((req, res, next) => {
  next(new AppError(`Endpoint not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
});

// Central Error Handler (Section 10 Standard Error Shape)
app.use(errorHandler);
