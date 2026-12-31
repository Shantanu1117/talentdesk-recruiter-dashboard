import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const cleanEnvString = (value) =>
  String(value || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');

const nodeEnv = cleanEnvString(process.env.NODE_ENV) || 'development';
const isProduction = nodeEnv === 'production';

const mongoUri = cleanEnvString(process.env.MONGODB_URI) || (isProduction ? '' : 'mongodb://127.0.0.1:27017/talentdesk');
const jwtSecret = cleanEnvString(process.env.JWT_SECRET) || (isProduction ? '' : crypto.randomBytes(32).toString('hex'));

if (isProduction) {
  if (!mongoUri) {
    throw new Error('Missing required environment variable: MONGODB_URI');
  }
  if (!jwtSecret) {
    throw new Error('Missing required environment variable: JWT_SECRET');
  }
  if (jwtSecret.length < 32) {
    throw new Error('Production JWT_SECRET must be at least 32 characters long.');
  }
  if (/^mongodb:\/\/(127\.0\.0\.1|localhost)/i.test(mongoUri)) {
    throw new Error('Production MONGODB_URI must not point to localhost or 127.0.0.1.');
  }
}

export const env = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv,
  isProduction,
  mongoUri,
  mongoDbName: cleanEnvString(process.env.MONGODB_DB_NAME) || 'talentdesk',
  jwtSecret,
  jwtExpiresIn: cleanEnvString(process.env.JWT_EXPIRES_IN) || '7d',
  clientUrl: cleanEnvString(process.env.CLIENT_URL) || (isProduction ? '' : 'http://localhost:5173'),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 900000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 500,
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX) || 100
};
