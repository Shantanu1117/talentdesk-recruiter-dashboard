import { validationResult } from 'express-validator';
import { sendError } from '../utils/apiResponse.js';

export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path,
      message: err.msg
    }));
    return sendError(res, formatted[0].message, 400, formatted);
  }
  return next();
};
