import mongoose from 'mongoose';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Returns the health status of the Express API and MongoDB connection.
 */
export const getHealthStatus = (req, res) => {
  const dbReadyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    status: 'ok',
    message: 'User Registration Management System API is running',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    uptime: Math.round(process.uptime()),
    database: {
      status: DB_STATES[dbReadyState] || 'unknown',
    },
  });
};
