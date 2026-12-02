export function createShutdown({ server, pool, logger, timeoutMs = 10000 } = {}) {
  let pending;
  return function shutdown(signal) {
    if (pending) {
      return pending;
    }
    pending = (async () => {
      let timer;
      try {
        await Promise.race([
          (async () => {
            await new Promise((resolve, reject) =>
              server.close((error) => (error ? reject(error) : resolve())),
            );
            await pool.end();
          })(),
          new Promise((resolve, reject) => {
            timer = setTimeout(() => reject(new Error('Shutdown timeout')), timeoutMs);
          }),
        ]);
        logger.info('shutdown_complete', { signal });
      } catch (error) {
        server.closeAllConnections?.();
        logger.error('shutdown_failed', { signal });
        throw error;
      } finally {
        clearTimeout(timer);
      }
    })();
    return pending;
  };
}
