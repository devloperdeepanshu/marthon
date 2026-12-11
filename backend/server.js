const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const {
  ensureDefaultEvent,
  ensureDefaultAnalytics,
  ensureDefaultAdmin
} = require('./utils/ensureDefaults');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not defined in environment variables.');
    }

    await connectDB();
    await Promise.all([
      ensureDefaultEvent(),
      ensureDefaultAnalytics(),
      ensureDefaultAdmin()
    ]);

    const server = app.listen(PORT, () => {
      console.log(`Marathon server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
