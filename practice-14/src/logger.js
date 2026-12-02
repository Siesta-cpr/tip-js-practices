import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
const levels = { debug: 0, info: 1, warn: 2, error: 3 };
function redact(value) {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [
        k,
        /^(password|authorization|cookie|connectionString)$/i.test(k) ? '[REDACTED]' : redact(v),
      ]),
    );
  }
  return value;
}
export function createLogger({
  level = 'info',
  output = (line) => process.stdout.write(line),
  clock = () => new Date(),
} = {}) {
  const logger = {};
  for (const severity of Object.keys(levels)) {
    logger[severity] = (event, fields = {}) => {
      if (levels[severity] < levels[level]) {
        return;
      }
      output(
        JSON.stringify({
          ...redact(fields),
          timestamp: new Date(clock()).toISOString(),
          level: severity,
          event,
        }) + '\n',
      );
    };
  }
  return logger;
}
export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
  slowRequestMs = 1000,
} = {}) {
  return (req, res, next) => {
    const requestId = createRequestId();
    const start = clock();
    res.setHeader('X-Request-Id', requestId);
    res.once('finish', () => {
      const fields = {
        requestId,
        method: req.method,
        path: req.originalUrl.split('?')[0],
        status: res.statusCode,
        durationMs: Math.max(0, clock() - start),
      };
      logger.info('http_request', fields);
      if (fields.durationMs >= slowRequestMs) {
        logger.warn('slow_request', fields);
      }
    });
    next();
  };
}
