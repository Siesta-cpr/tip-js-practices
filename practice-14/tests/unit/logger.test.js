import assert from 'node:assert/strict';
import test from 'node:test';
import { EventEmitter } from 'node:events';
import { createLogger, requestLogger } from '../../src/logger.js';
function recorder(level = 'debug') {
  const lines = [];
  return {
    lines,
    logger: createLogger({
      level,
      output: (line) => lines.push(line),
      clock: () => new Date('2026-12-02T10:00:00Z'),
    }),
  };
}
test('logger пишет одну JSON-запись', () => {
  const { logger, lines } = recorder();
  logger.info('started', { version: '1.0.0' });
  assert.equal(lines.length, 1);
  assert.equal(lines[0].split('\n').length, 2);
  assert.deepEqual(JSON.parse(lines[0]), {
    timestamp: '2026-12-02T10:00:00.000Z',
    level: 'info',
    event: 'started',
    version: '1.0.0',
  });
});
test('logger отбрасывает события ниже уровня', () => {
  const { logger, lines } = recorder('warn');
  logger.debug('a');
  logger.info('b');
  logger.warn('c');
  logger.error('d');
  assert.deepEqual(
    lines.map((l) => JSON.parse(l).level),
    ['warn', 'error'],
  );
});
test('logger рекурсивно скрывает чувствительные ключи', () => {
  const { logger, lines } = recorder();
  const source = {
    Password: 'secret',
    nested: { Authorization: 'secret', COOKIE: 'secret', connectionString: 'secret' },
    items: [{ password: 'secret' }],
  };
  logger.info('safe', source);
  assert.doesNotMatch(lines[0], /secret/);
  assert.equal(JSON.parse(lines[0]).nested.COOKIE, '[REDACTED]');
  assert.equal(source.Password, 'secret');
});
function completedRequest(elapsed, threshold) {
  const { logger, lines } = recorder();
  const res = new EventEmitter();
  res.statusCode = 201;
  res.setHeader = (k, v) => {
    res[k] = v;
  };
  let now = 0;
  let next = 0;
  requestLogger({
    logger,
    createRequestId: () => 'request-5',
    clock: () => now,
    slowRequestMs: threshold,
  })({ method: 'POST', originalUrl: '/api/tasks?secret=hidden' }, res, () => next++);
  now = elapsed;
  res.emit('finish');
  assert.equal(next, 1);
  assert.equal(res['X-Request-Id'], 'request-5');
  return lines.map((l) => JSON.parse(l));
}
test('requestLogger фиксирует ответ и X-Request-Id без query', () => {
  const [event] = completedRequest(12, 100);
  assert.equal(event.event, 'http_request');
  assert.equal(event.requestId, 'request-5');
  assert.equal(event.method, 'POST');
  assert.equal(event.path, '/api/tasks');
  assert.equal(event.status, 201);
  assert.equal(event.durationMs, 12);
});
test('Вариант 5: медленный запрос создаёт warn на границе порога', () => {
  assert.equal(completedRequest(9, 10).length, 1);
  const events = completedRequest(10, 10);
  assert.equal(events.length, 2);
  assert.equal(events[1].event, 'slow_request');
  assert.equal(events[1].level, 'warn');
});
