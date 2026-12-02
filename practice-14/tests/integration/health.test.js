import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { request, startServer } from '../support/http.js';
async function check(ping, path, run) {
  const server = await startServer(createApp({ store: { ping }, releaseVersion: '1.0.0' }));
  try {
    await run(await request(server.origin, path));
  } finally {
    await server.close();
  }
}
test('liveness не обращается к PostgreSQL', async () => {
  let calls = 0;
  await check(
    async () => {
      calls++;
      throw new Error('forbidden');
    },
    '/health/live',
    ({ response, body }) => {
      assert.equal(response.status, 200);
      assert.deepEqual(body, { status: 'ok' });
    },
  );
  assert.equal(calls, 0);
});
test('readiness сообщает версию при доступной базе', async () => {
  await check(
    async () => true,
    '/health/ready',
    ({ response, body }) => {
      assert.equal(response.status, 200);
      assert.deepEqual(body, { status: 'ready', version: '1.0.0' });
    },
  );
});
test('readiness скрывает подробности отказа базы', async () => {
  for (const ping of [
    async () => {
      throw new Error('secret');
    },
    async () => false,
  ]) {
    await check(ping, '/health/ready', ({ response, body }) => {
      assert.equal(response.status, 503);
      assert.deepEqual(body, { status: 'not_ready', version: '1.0.0' });
    });
  }
});
