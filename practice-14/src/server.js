import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createPool } from './db.js';
import { createPostgresStore } from './store.js';
import { createLogger } from './logger.js';
import { createShutdown } from './lifecycle.js';
let pool;
let logger = createLogger();
try {
  const config = readConfig();
  logger = createLogger({ level: config.logLevel });
  pool = createPool(config.connectionString);
  const store = createPostgresStore(pool);
  await store.ping();
  const server = createApp({ ...config, store, logger }).listen(config.port, config.host, () =>
    logger.info('server_started', { port: config.port, version: config.releaseVersion }),
  );
  const shutdown = createShutdown({ server, pool, logger });
  server.on('error', () => {
    logger.error('server_error');
    process.exitCode = 1;
    pool.end().catch(() => {});
  });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () =>
      shutdown(signal).then(
        () => {
          process.exitCode = 0;
        },
        () => {
          process.exitCode = 1;
          process.exit(1);
        },
      ),
    );
  }
} catch {
  logger.error('startup_failed');
  if (pool) {
    await pool.end().catch(() => {});
  }
  process.exitCode = 1;
}
