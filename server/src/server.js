import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

let server;

async function start() {
  try {
    await connectDB(env.mongoUri);
    console.log(`[DB] Connected to MongoDB: ${env.mongoUri}`);

    const app = createApp();
    server = app.listen(env.port, () => {
      console.log(`[API] BugFlow server running at http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[BOOT] Failed to start server:', err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[SHUTDOWN] Received ${signal}. Closing server...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();

