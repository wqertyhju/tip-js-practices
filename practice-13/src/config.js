import "dotenv/config";

const MIN_PORT = 1024;
const MAX_PORT = 65535;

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

export function readConfig(env = process.env) {
  return {
    apiPort: parsePort(env.API_PORT),
    databaseUrl: parseDatabaseUrl(env.DATABASE_URL),
    enableDebugReset: parseBoolean(env.ENABLE_DEBUG_RESET, false),
  };
}
