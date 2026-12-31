import { Recruiter } from '../models/Recruiter.js';
import { verifyAuthToken } from '../services/tokenService.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  }

  if (!token) {
    throw new AppError('Authentication required. Please sign in.', 401);
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch {
    throw new AppError('Invalid or expired session token. Please sign in again.', 401);
  }

  const recruiter = await Recruiter.findById(decoded.sub);
  if (!recruiter) {
    throw new AppError('Account associated with this token no longer exists.', 401);
  }

  req.recruiter = recruiter;
  next();
});

export const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.recruiter || !allowedRoles.includes(req.recruiter.role)) {
    return next(new AppError('You do not have permission to perform this action.', 403));
  }
  return next();
};
