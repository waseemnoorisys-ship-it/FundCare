import { AppError } from './AppError.js';
import { logger } from '../../config/logger.js';

export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal server error';
  let details = err.details || [];

  // Handle Joi validation errors
  if (err.isJoi) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = err.details.map(d => ({
      path: d.path.join('.'),
      message: d.message
    }));
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Prevent logging personal or sensitive data per SEC-08
  logger.error(`[${req.method}] ${req.originalUrl} - ${statusCode} ${code}: ${message}`);

  return res.status(statusCode).json({
    code,
    message,
    details
  });
}
