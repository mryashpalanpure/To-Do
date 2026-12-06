import { Router } from 'express';
import { getDatabaseState } from '../config/db.js';

/**
 * Create the health check router.
 * Accepts an optional state provider for testing.
 */
export function createHealthRouter(dbStateProvider = getDatabaseState) {
  const router = Router();

  router.get('/', (_req, res) => {
    const database = dbStateProvider();
    const isHealthy = database === 'connected';

    res.status(isHealthy ? 200 : 503).json({
      status: isHealthy ? 'ok' : 'degraded',
      service: 'mern-taskflow-server',
      database,
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    });
  });

  return router;
}
