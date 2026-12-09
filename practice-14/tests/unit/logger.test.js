import test from "node:test";
import assert from "node:assert/strict";
import { createLogger, requestLogger } from "../../src/logger.js";

function createMemoryOutput() {
  const lines = [];
  return {
    lines,
    write(chunk) {
      lines.push(chunk);
      return true;
    },
  };
}

function createFakeRes() {
  const headers = {};
  const listeners = {};
  return {
    headers,
    statusCode: 200,
    set(name, value) {
      headers[name.toLowerCase()] = value;
    },
    on(event, handler) {
      listeners[event] = handler;
    },
    emit(event) {
      if (listeners[event]) {
        listeners[event]();
      }
    },
  };
}

test("createLogger: пишет одну JSON-строку на событие", () => {
  const output = createMemoryOutput();
  const logger = createLogger({
    level: "info",
    output,
    clock: () => new Date("2026-01-01T00:00:00.000Z"),
  });
  logger.info("started", { releaseVersion: "1.0.0" });
  assert.equal(output.lines.length, 1);
  assert.ok(output.lines[0].endsWith("\n"));
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.timestamp, "2026-01-01T00:00:00.000Z");
  assert.equal(record.level, "info");
  assert.equal(record.event, "started");
  assert.equal(record.releaseVersion, "1.0.0");
});

test("createLogger: уровень ниже настроенного не пишется", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "warn", output });
  logger.debug("debug-event");
  logger.info("info-event");
  logger.warn("warn-event");
  logger.error("error-event");
  const events = output.lines.map((line) => JSON.parse(line).event);
  assert.deepEqual(events, ["warn-event", "error-event"]);
});

test("createLogger: пароль, authorization, cookie и connectionString скрываются во вложенных объектах", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "info", output });
  logger.info("db", {
    password: "secret",
    nested: { authorization: "Bearer x", cookie: "sid=1", connectionString: "postgres://u:p@h/d" },
    arr: [{ password: "inner" }],
  });
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.password, "[REDACTED]");
  assert.equal(record.nested.authorization, "[REDACTED]");
  assert.equal(record.nested.cookie, "[REDACTED]");
  assert.equal(record.nested.connectionString, "[REDACTED]");
  assert.equal(record.arr[0].password, "[REDACTED]");
});

test("requestLogger: X-Request-Id создаётся, возвращается и попадает в лог", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "info", output });
  const middleware = requestLogger({
    logger,
    createRequestId: () => "req-123",
    clock: (() => {
      let value = 0;
      return () => {
        value += 5;
        return value;
      };
    })(),
  });
  const req = { method: "GET", originalUrl: "/api/tasks?q=secret" };
  const res = createFakeRes();
  middleware(req, res, () => {});
  assert.equal(res.headers["x-request-id"], "req-123");
  res.emit("finish");
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.requestId, "req-123");
});

test("requestLogger: path не содержит query string", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "info", output });
  const middleware = requestLogger({ logger, createRequestId: () => "req-1" });
  const req = { method: "GET", originalUrl: "/api/tasks?q=secret&password=1" };
  const res = createFakeRes();
  middleware(req, res, () => {});
  res.emit("finish");
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.path, "/api/tasks");
  assert.ok(!JSON.stringify(record).includes("q=secret"));
  assert.ok(!JSON.stringify(record).includes("password=1"));
});

test("requestLogger: durationMs считается от реального времени запроса", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "info", output });
  let current = 100;
  const clock = () => {
    const v = current;
    current += 4.5;
    return v;
  };
  const middleware = requestLogger({ logger, createRequestId: () => "req-1", clock });
  const req = { method: "GET", originalUrl: "/api/tasks" };
  const res = createFakeRes();
  middleware(req, res, () => {});
  res.emit("finish");
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.durationMs, 4.5);
});

test("requestLogger: в логе есть status и durationMs, requestId один и тот же", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "info", output });
  const middleware = requestLogger({ logger, createRequestId: () => "req-7" });
  const req = { method: "POST", originalUrl: "/api/tasks" };
  const res = createFakeRes();
  res.statusCode = 201;
  middleware(req, res, () => {});
  assert.equal(res.headers["x-request-id"], "req-7");
  res.emit("finish");
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.requestId, "req-7");
  assert.equal(record.status, 201);
  assert.equal(record.method, "POST");
  assert.equal(typeof record.durationMs, "number");
});

test("вариант 5: медленный запрос пишется на уровне warn при slowMs", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "info", output });
  let current = 0;
  const clock = () => {
    const v = current;
    current += 50;
    return v;
  };
  const middleware = requestLogger({
    logger,
    createRequestId: () => "slow-1",
    clock,
    slowMs: 20,
  });
  const req = { method: "GET", originalUrl: "/api/tasks?q=x" };
  const res = createFakeRes();
  middleware(req, res, () => {});
  res.emit("finish");
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.level, "warn");
  assert.equal(record.event, "http_slow_request");
  assert.equal(record.slowThresholdMs, 20);
  assert.ok(record.durationMs > 20);
});

test("вариант 5: быстрый запрос остаётся на уровне info", () => {
  const output = createMemoryOutput();
  const logger = createLogger({ level: "info", output });
  let current = 0;
  const clock = () => {
    const v = current;
    current += 1;
    return v;
  };
  const middleware = requestLogger({
    logger,
    createRequestId: () => "fast-1",
    clock,
    slowMs: 1000,
  });
  const req = { method: "GET", originalUrl: "/api/tasks" };
  const res = createFakeRes();
  middleware(req, res, () => {});
  res.emit("finish");
  const record = JSON.parse(output.lines[0]);
  assert.equal(record.level, "info");
  assert.equal(record.event, "http_request");
});
