import app from './app.js';
import { connectDatabase, disconnectDatabase, redactMongoUri } from './config/db.js';
import { env } from './config/env.js';

const HOST = '0.0.0.0';
let server = null;
let shuttingDown = false;

const shutdown = async (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}. Closing TalentDesk API gracefully...`);

  const forceTimer = setTimeout(() => {
    process.exit(1);
  }, 10000);
  forceTimer.unref();

  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDatabase();
    clearTimeout(forceTimer);
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', redactMongoUri(error.message));
    clearTimeout(forceTimer);
    process.exit(1);
  }
};

const startServer = async () => {
  try {
    const connection = await connectDatabase();
    console.log(`MongoDB connected to database "${connection.name}"`);

    server = app.listen(env.port, HOST, () => {
      console.log(`TalentDesk API listening on http://${HOST}:${env.port} (${env.nodeEnv})`);
    });

    server.on('error', (error) => {
      console.error('HTTP server error:', redactMongoUri(error.message));
      process.exit(1);
    });

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start TalentDesk API:', redactMongoUri(error.message));
    process.exit(1);
  }
};

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', redactMongoUri(reason?.message || reason));
});

startServer();
