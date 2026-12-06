import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { getDatabaseState } from './config/db.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { Task } from './models/Task.js';
import { createHealthRouter } from './routes/health.js';
import { createTasksRouter } from './routes/tasks.js';

/**
 * Construct and configure the Express application without binding a port.
 */
export function createApp({
  TaskModel = Task,
  dbStateProvider = getDatabaseState,
  corsOrigin = process.env.CORS_ORIGIN || '*',
  enableLogging = process.env.NODE_ENV !== 'test',
} = {}) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigin === '*' ? '*' : corsOrigin.split(',').map((origin) => origin.trim()),
    })
  );
  app.use(express.json({ limit: '1mb' }));

  if (enableLogging) {
    app.use(morgan('short'));
  }

  app.get('/api', (_req, res) => {
    res.json({
      name: 'MERN TaskFlow API',
      version: '1.0.0',
      endpoints: ['/api/health', '/api/tasks'],
    });
  });

  app.use('/api/health', createHealthRouter(dbStateProvider));
  app.use('/api/tasks', createTasksRouter(TaskModel));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
