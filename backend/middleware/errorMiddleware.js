import multer from 'multer';
import { removeFileIfExists } from './uploadMiddleware.js';

/**
 * Handles requests to undefined routes by creating a 404 error.
 */
export const notFound = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Centralized Express error-handling middleware.
 */
export const errorHandler = async (err, req, res, _next) => {
  // Clean up any uploaded file if an error occurred during the request
  if (req.file?.path) {
    await removeFileIfExists(req.file.path);
  }

  let statusCode = err.statusCode || (res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Internal Server Error';
  let errors;

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Profile picture size must not exceed 2MB.';
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      message = 'Unexpected file field. Use "profilePicture" for image uploads.';
    }
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000 || err.name === 'DuplicateEmailError') {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0];
    message =
      err.name === 'DuplicateEmailError'
        ? err.message
        : duplicateField
          ? `Duplicate value for ${duplicateField}`
          : 'Duplicate field value entered';
  } else if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    message = errors.map((item) => item.message).join(', ');
  } else if (Array.isArray(err.validationErrors)) {
    statusCode = 400;
    errors = err.validationErrors;
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
