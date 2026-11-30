import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import healthRoutes from './routes/healthRoutes.js';
import userRoutes from '../routes/userRoutes.js';
import { notFound, errorHandler } from '../middleware/errorMiddleware.js';
import { uploadsDir } from '../middleware/uploadMiddleware.js';

const app = express();

const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'https://user-registration-management-system-weld.vercel.app',
];

const VERCEL_PROJECT_ORIGIN_REGEX =
  /^https:\/\/user-registration-management-system(-[a-z0-9-]+)?\.vercel\.app$/;

const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([...DEFAULT_ALLOWED_ORIGINS, ...configuredOrigins]);

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, '');
  return allowedOrigins.has(normalized) || VERCEL_PROJECT_ORIGIN_REGEX.test(normalized);
};

// Core middleware
app.use(
  cors({
    origin(origin, callback) {
        if (isOriginAllowed(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
          credentials: true,
            optionsSuccessStatus: 204,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));

// Root routes for deployment health checks and API discovery
app.get(['/', '/api'], (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'User Registration Management System API is running',
    endpoints: {
      health: '/api/health',
      users: '/api/users',
    },
  });
});

// API routes
app.use('/api/health', healthRoutes);
app.use(
  '/api/users',
  async (_req, _res, next) => {
    try {
      await connectDB();
      return next();
    } catch (error) {
      return next(error);
    }
  },
  userRoutes
);

// Error-handling middleware (must be registered after routes)
app.use(notFound);
app.use(errorHandler);

export default app;
