import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const SENSITIVE_KEYS = ["password", "authorization", "cookie", "connectionstring"];

function redact(value) {
  if (value === null || value === undefined) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redact(item));
  }
  if (typeof value === "object") {
    const result = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE_KEYS.includes(key.toLowerCase())) {
        result[key] = "[REDACTED]";
      } else {
        result[key] = redact(val);
      }
    }
    return result;
  }
  return value;
}

export function createLogger({
  level = "info",
  output = process.stdout,
  clock = () => new Date(),
} = {}) {
  const threshold = LEVELS[level] ?? LEVELS.info;

  function log(eventLevel, event, fields = {}) {
    if ((LEVELS[eventLevel] ?? LEVELS.info) < threshold) {
      return;
    }
    const record = {
      timestamp: clock().toISOString(),
      level: eventLevel,
      event,
      ...redact(fields),
    };
    output.write(JSON.stringify(record) + "\n");
  }

  return {
    debug: (event, fields) => log("debug", event, fields),
    info: (event, fields) => log("info", event, fields),
    warn: (event, fields) => log("warn", event, fields),
    error: (event, fields) => log("error", event, fields),
  };
}

export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
  slowMs = 1000,
} = {}) {
  return function middleware(req, res, next) {
    const requestId = createRequestId();
    const startedAt = clock();
    res.set("X-Request-Id", requestId);

    res.on("finish", () => {
      const durationMs = Number((clock() - startedAt).toFixed(2));
      const fields = {
        requestId,
        method: req.method,
        path: req.originalUrl.split("?")[0],
        status: res.statusCode,
        durationMs,
      };
      if (durationMs > slowMs) {
        logger.warn("http_slow_request", { ...fields, slowThresholdMs: slowMs });
      } else {
        logger.info("http_request", fields);
      }
    });

    next();
  };
}
