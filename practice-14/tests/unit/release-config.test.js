import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';
const base = { DATABASE_URL: 'postgresql://test' };
test('readConfig читает API_HOST и отклоняет пробелы', () => {
  assert.equal(readConfig({ ...base, API_HOST: '0.0.0.0' }).host, '0.0.0.0');
  for (const API_HOST of ['', ' ', 'a b', 'a'.repeat(256)]) {
    assert.throws(() => readConfig({ ...base, API_HOST }), /API_HOST/);
  }
});
test('readConfig применяет безопасные значения релиза', () => {
  const c = readConfig(base);
  assert.equal(c.environment, 'development');
  assert.equal(c.logLevel, 'info');
  assert.equal(c.releaseVersion, '0.0.0-local');
});
test('readConfig отклоняет неизвестные environment, level и version', () => {
  for (const change of [
    { NODE_ENV: 'bad' },
    { LOG_LEVEL: 'bad' },
    { RELEASE_VERSION: 'bad version' },
    { RELEASE_VERSION: '' },
    { SLOW_REQUEST_MS: 'bad' },
    { SLOW_REQUEST_MS: '-1' },
  ]) {
    assert.throws(() => readConfig({ ...base, ...change }));
  }
});
test('readConfig запрещает debug reset в production', () => {
  assert.throws(
    () => readConfig({ ...base, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'true' }),
    /production/,
  );
  assert.equal(readConfig({ ...base, NODE_ENV: 'production' }).enableDebugReset, false);
});
