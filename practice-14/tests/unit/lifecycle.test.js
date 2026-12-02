import assert from 'node:assert/strict';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';
function fixture() {
  const calls = [];
  return {
    calls,
    server: {
      close(callback) {
        calls.push('close');
        callback();
      },
    },
    pool: {
      async end() {
        calls.push('end');
      },
    },
    logger: {
      info(event) {
        calls.push(event);
      },
      error(event) {
        calls.push(event);
      },
    },
  };
}
test('shutdown закрывает сервер, pool и пишет лог', async () => {
  const f = fixture();
  await createShutdown(f)('SIGTERM');
  assert.deepEqual(f.calls, ['close', 'end', 'shutdown_complete']);
});
test('повторный shutdown возвращает тот же Promise', async () => {
  const f = fixture();
  const stop = createShutdown(f);
  const first = stop('SIGINT');
  assert.equal(stop('SIGTERM'), first);
  await first;
  assert.deepEqual(f.calls, ['close', 'end', 'shutdown_complete']);
});
test('shutdown ограничен таймаутом', async () => {
  const f = fixture();
  f.server.close = () => {};
  await assert.rejects(createShutdown({ ...f, timeoutMs: 10 })('SIGTERM'), /timeout/);
  assert.deepEqual(f.calls, ['shutdown_failed']);
});
