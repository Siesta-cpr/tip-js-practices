import { Router } from 'express';
export function createHealthRouter({ store, releaseVersion = '0.0.0-local' } = {}) {
  const router = Router();
  router.get('/live', (req, res) => res.json({ status: 'ok' }));
  router.get('/ready', async (req, res) => {
    try {
      if (!(await store.ping())) {
        throw new Error('not ready');
      }
      res.json({ status: 'ready', version: releaseVersion });
    } catch {
      res.status(503).json({ status: 'not_ready', version: releaseVersion });
    }
  });
  return router;
}
export function healthMetrics(req, res) {
  res.json({ status: 'ok', uptime: process.uptime(), memory: process.memoryUsage() });
}
