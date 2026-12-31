import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export const notFoundHandler = (req, res) => {
  return sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';
  let errors = err.details || undefined;

  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}.`;
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    const fieldErrors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message
    }));
    message = fieldErrors[0]?.message || 'Validation failed.';
    errors = fieldErrors;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateKey = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `A record with this ${duplicateKey} already exists.`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired authentication token.';
  }

  if (statusCode >= 500 && env.isProduction) {
    message = 'An unexpected server error occurred.';
  }

  return sendError(res, message, statusCode, errors);
};
