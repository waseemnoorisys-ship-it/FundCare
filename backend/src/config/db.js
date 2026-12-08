import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

let isReplicaSet = false;

export async function connectDB() {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI);
    logger.info(`MongoDB connected to: ${conn.connection.host}/${conn.connection.name}`);

    // Verify Replica Set status (Required for multi-document ACID transactions per SOW Section 11 & FIN-01)
    const adminDb = conn.connection.db.admin();
    try {
      const status = await adminDb.command({ replSetGetStatus: 1 });
      isReplicaSet = status && status.ok === 1;
      logger.info(`MongoDB Replica Set detected: set="${status.set}", state="${status.myState}"`);
    } catch (err) {
      isReplicaSet = false;
      logger.warn('MongoDB is NOT running as a Replica Set. Note: Multi-document transactions require a replica set in production/staging.');
    }

    return conn;
  } catch (error) {
    logger.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
}

export function getDBStatus() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const stateIndex = mongoose.connection.readyState;
  return {
    status: states[stateIndex] || 'unknown',
    replicaSet: isReplicaSet ? 'active' : 'standalone'
  };
}
