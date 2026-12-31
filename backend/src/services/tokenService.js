import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';

export const signAuthToken = (recruiter) => {
  return jwt.sign(
    {
      sub: recruiter._id.toString(),
      email: recruiter.email,
      role: recruiter.role
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

export const verifyAuthToken = (token) => {
  return jwt.verify(token, env.jwtSecret);
};

export const generatePasswordResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  return { rawToken, hashedToken, expiresAt };
};

export const hashResetToken = (rawToken) => {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
};
