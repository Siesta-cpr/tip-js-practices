function parsePort(raw) {
  if (!/^\d+$/.test(raw)) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error('API_PORT должен быть целым числом от 1024 до 65535.');
  }
  return port;
}

function parseBoolean(raw, name) {
  if (raw === undefined) {
    return false;
  }
  if (raw === 'true') {
    return true;
  }
  if (raw === 'false') {
    return false;
  }
  throw new Error(`${name} должен быть true или false.`);
}

export function readConfig(env = process.env) {
  const connectionString = env.DATABASE_URL?.trim();
  if (!connectionString) {
    throw new Error('Не задан DATABASE_URL. Создайте .env по образцу .env.example.');
  }
  const host = env.API_HOST ?? '127.0.0.1';
  if (!host || /\s/.test(host) || host.length > 255) {
    throw new Error('API_HOST некорректен.');
  }
  const environment = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production'].includes(environment)) {
    throw new Error('NODE_ENV некорректен.');
  }
  const logLevel = env.LOG_LEVEL ?? 'info';
  if (!['debug', 'info', 'warn', 'error'].includes(logLevel)) {
    throw new Error('LOG_LEVEL некорректен.');
  }
  const releaseVersion = env.RELEASE_VERSION ?? '0.0.0-local';
  if (!/^[a-zA-Z0-9._-]{1,64}$/.test(releaseVersion)) {
    throw new Error('RELEASE_VERSION некорректен.');
  }
  const slowRequestMs = Number(env.SLOW_REQUEST_MS ?? '1000');
  if (!Number.isFinite(slowRequestMs) || slowRequestMs < 0) {
    throw new Error('SLOW_REQUEST_MS некорректен.');
  }
  if (environment === 'production' && parseBoolean(env.ENABLE_DEBUG_RESET, 'ENABLE_DEBUG_RESET')) {
    throw new Error('Debug reset запрещён в production.');
  }
  return {
    host,
    environment,
    logLevel,
    releaseVersion,
    slowRequestMs,
    port: parsePort(env.API_PORT ?? '5505'),
    connectionString,
    enableDebugReset: parseBoolean(env.ENABLE_DEBUG_RESET, 'ENABLE_DEBUG_RESET'),
  };
}
