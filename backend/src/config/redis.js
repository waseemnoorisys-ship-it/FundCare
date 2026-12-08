import { logger } from './logger.js';

// Redis is currently disabled by configuration
export const redis = null;

export async function connectRedis() {
  logger.info('Redis is disabled for current development phase.');
  return null;
}

export function getRedisStatus() {
  return {
    status: 'disabled'
  };
}
