import { app } from './app.js';
import { env } from './src/config/env.js';
import { logger } from './src/config/logger.js';
import { connectDB } from './src/config/db.js';
import mongoose from 'mongoose';

async function bootstrap() {
  try {
    // 1. Connect MongoDB
    await connectDB();

    // 2. Start Express HTTP Server
    const server = app.listen(env.PORT, () => {
      logger.info(`CrowdFundCare Backend running on port ${env.PORT} [${env.NODE_ENV}]`);
      logger.info(`Health check available at: http://localhost:${env.PORT}/api/v1/health`);
    });

    // Graceful Shutdown
    const shutdown = async (signal) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      server.close(async () => {
        logger.info('HTTP server closed.');
        try {
          await mongoose.connection.close();
          logger.info('MongoDB connection closed.');
          process.exit(0);
        } catch (err) {
          logger.error(`Error during shutdown: ${err.message}`);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    logger.error(`Bootstrap failure: ${error.message}`);
    process.exit(1);
  }
}

bootstrap();
