import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import {
  errorHandler,
  notFoundHandler
} from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.use(helmet());

  app.use(
    cors({
      origin: env.clientOrigin
        .split(',')
        .map((s) => s.trim()),
      credentials: true,
    })
  );

  if (env.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false }));

  // Backend API routes
  app.use('/api', apiRoutes);

  // Serve React frontend in production
  if (env.nodeEnv === 'production') {
    const clientPath = path.resolve(
      __dirname,
      '../../client/dist'
    );

    app.use(express.static(clientPath));

    // Support React Router and page refresh
    app.get(/^(?!\/api(?:\/|$)).*/, (req, res) => {
      res.sendFile(path.join(clientPath, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.json({
        success: true,
        name: 'BugFlow API',
        version: '1.0.0',
        health: '/api/health',
      });
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
