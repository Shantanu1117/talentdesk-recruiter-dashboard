import mongoose from 'mongoose';
import { env } from './env.js';

export const redactMongoUri = (text) => {
  return String(text || '').replace(/(mongodb(?:\+srv)?:\/\/[^:/@\s]+:)([^\s]+)(@[^/@\s?#]+)/gi, '$1***$3');
};

export const normalizeMongoUri = (rawUri) => {
  const cleaned = String(rawUri || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');

  const match = cleaned.match(/^(mongodb(?:\+srv)?:\/\/)([^/]+)(\/.*)?$/i);
  if (!match) return cleaned;

  const [, protocol, authority, rest = ''] = match;
  const lastAtIndex = authority.lastIndexOf('@');
  if (lastAtIndex === -1) {
    return `${protocol}${authority}${rest}`;
  }

  const credentials = authority.slice(0, lastAtIndex);
  const host = authority.slice(lastAtIndex + 1);
  const colonIndex = credentials.indexOf(':');
  if (colonIndex === -1) {
    return `${protocol}${authority}${rest}`;
  }

  const rawUser = credentials.slice(0, colonIndex);
  const rawPass = credentials.slice(colonIndex + 1);

  const safeDecode = (part) => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  };

  const encodedUser = encodeURIComponent(safeDecode(rawUser));
  const encodedPass = encodeURIComponent(safeDecode(rawPass));
  return `${protocol}${encodedUser}:${encodedPass}@${host}${rest}`;
};

export const getDatabaseStatus = () => {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  const stateCode = mongoose.connection.readyState;
  return {
    stateCode,
    status: states[stateCode] || 'unknown',
    connected: stateCode === 1,
    database: mongoose.connection.name || env.mongoDbName
  };
};

export const connectDatabase = async (uri = env.mongoUri, options = {}) => {
  const normalized = normalizeMongoUri(uri);
  if (!normalized) {
    throw new Error('MongoDB connection URI is empty.');
  }

  const hasExplicitDbPath = /^mongodb(?:\+srv)?:\/\/[^/]+\/[^?]+/i.test(normalized);
  const connectOptions = {
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    ...(!hasExplicitDbPath ? { dbName: options.dbName || env.mongoDbName } : {}),
    ...options
  };

  mongoose.set('strictQuery', true);
  await mongoose.connect(normalized, connectOptions);
  return mongoose.connection;
};

export const disconnectDatabase = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};
