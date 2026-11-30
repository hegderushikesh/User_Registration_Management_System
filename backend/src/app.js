import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/healthRoutes.js';
import userRoutes from '../routes/userRoutes.js';
import { notFound, errorHandler } from '../middleware/errorMiddleware.js';
import { uploadsDir } from '../middleware/uploadMiddleware.js';

const app = express();

// Core middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));

// API routes
app.use('/api/health', healthRoutes);
app.use('/api/users', userRoutes);

// Error-handling middleware (must be registered after routes)
app.use(notFound);
app.use(errorHandler);

export default app;
