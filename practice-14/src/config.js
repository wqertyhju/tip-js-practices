import "dotenv/config";

const MIN_PORT = 1024;
const MAX_PORT = 65535;
const ENVIRONMENTS = ["development", "test", "production"];
const LOG_LEVELS = ["debug", "info", "warn", "error"];

function parseHost(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return "127.0.0.1";
  }
  const host = String(raw).trim();
  if (host.length > 255 || /\s/.test(host)) {
    throw new Error("API_HOST должен быть непустой строкой без пробелов, не длиннее 255");
  }
  return host;
}

function parsePort(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return 5505;
  }
  const text = String(raw).trim();
  if (!/^\d+$/.test(text)) {
    throw new Error(`API_PORT должен быть целым числом, получено: ${raw}`);
  }
  const port = Number(text);
  if (port < MIN_PORT || port > MAX_PORT) {
    throw new Error(`API_PORT должен быть в диапазоне ${MIN_PORT}–${MAX_PORT}`);
  }
  return port;
}

function parseDatabaseUrl(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    throw new Error("DATABASE_URL не задан");
  }
  return String(raw).trim();
}

function parseBoolean(raw, fallback) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return fallback;
  }
  const text = String(raw).trim();
  if (text !== "true" && text !== "false") {
    throw new Error(`ENABLE_DEBUG_RESET должен быть true или false, получено: ${raw}`);
  }
  return text === "true";
}

function parseEnvironment(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return "development";
  }
  const value = String(raw).trim();
  if (!ENVIRONMENTS.includes(value)) {
    throw new Error(`NODE_ENV должен быть development, test или production, получено: ${raw}`);
  }
  return value;
}

function parseLogLevel(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return "info";
  }
  const value = String(raw).trim();
  if (!LOG_LEVELS.includes(value)) {
    throw new Error(`LOG_LEVEL должен быть debug, info, warn или error, получено: ${raw}`);
  }
  return value;
}

function parseReleaseVersion(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return "0.0.0-local";
  }
  const value = String(raw).trim();
  if (!/^[A-Za-z0-9._-]{1,64}$/.test(value)) {
    throw new Error("RELEASE_VERSION должен быть 1–64 символа: буквы, цифры, ., _, -");
  }
  return value;
}

function parseSlowRequestMs(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return 1000;
  }
  const text = String(raw).trim();
  if (!/^\d+$/.test(text)) {
    throw new Error(`SLOW_REQUEST_MS должен быть целым числом, получено: ${raw}`);
  }
  return Number(text);
}

export function readConfig(env = process.env) {
  const environment = parseEnvironment(env.NODE_ENV);
  const enableDebugReset = parseBoolean(env.ENABLE_DEBUG_RESET, false);

  if (environment === "production" && enableDebugReset) {
    throw new Error("ENABLE_DEBUG_RESET=true запрещён в production");
  }

  return {
    host: parseHost(env.API_HOST),
    port: parsePort(env.API_PORT),
    connectionString: parseDatabaseUrl(env.DATABASE_URL),
    enableDebugReset,
    environment,
    logLevel: parseLogLevel(env.LOG_LEVEL),
    releaseVersion: parseReleaseVersion(env.RELEASE_VERSION),
    slowRequestMs: parseSlowRequestMs(env.SLOW_REQUEST_MS),
  };
}
