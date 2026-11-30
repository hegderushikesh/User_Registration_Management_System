import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';
import healthRoutes from './routes/healthRoutes.js';
import userRoutes from '../routes/userRoutes.js';
import { notFound, errorHandler } from '../middleware/errorMiddleware.js';
import { uploadsDir } from '../middleware/uploadMiddleware.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Core middleware
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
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
