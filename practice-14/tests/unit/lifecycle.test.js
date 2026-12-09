import test from "node:test";
import assert from "node:assert/strict";
import { createShutdown } from "../../src/lifecycle.js";

function createSilentLogger() {
  return { debug() {}, info() {}, warn() {}, error() {} };
}

function createFakeServer({ onClose, delayMs = 0 } = {}) {
  let closed = false;
  return {
    close(callback) {
      closed = true;
      setTimeout(() => {
        if (onClose) {
          onClose();
        }
        callback();
      }, delayMs);
    },
    isClosed() {
      return closed;
    },
  };
}

function createFakePool({ failOnEnd = false } = {}) {
  let ended = false;
  return {
    async end() {
      ended = true;
      if (failOnEnd) {
        throw new Error("pool end failed");
      }
    },
    isEnded() {
      return ended;
    },
  };
}

function createRecordingLogger() {
  const events = [];
  return {
    events,
    debug(event, fields) {
      events.push({ level: "debug", event, fields });
    },
    info(event, fields) {
      events.push({ level: "info", event, fields });
    },
    warn(event, fields) {
      events.push({ level: "warn", event, fields });
    },
    error(event, fields) {
      events.push({ level: "error", event, fields });
    },
  };
}

test("createShutdown: graceful закрывает сервер и пул", async () => {
  const server = createFakeServer();
  const pool = createFakePool();
  const shutdown = createShutdown({ server, pool, logger: createSilentLogger() });
  await shutdown("SIGTERM");
  assert.equal(server.isClosed(), true);
  assert.equal(pool.isEnded(), true);
});

test("createShutdown: повторный вызов возвращает тот же Promise", async () => {
  const server = createFakeServer();
  const pool = createFakePool();
  const shutdown = createShutdown({ server, pool, logger: createSilentLogger() });
  const first = shutdown("SIGTERM");
  const second = shutdown("SIGINT");
  assert.equal(first, second);
  await first;
});

test("createShutdown: таймаут завершает shutdown и пишет warn", async () => {
  const logger = createRecordingLogger();
  const server = createFakeServer({ delayMs: 1000 });
  const pool = createFakePool();
  const shutdown = createShutdown({ server, pool, logger, timeoutMs: 20 });
  await shutdown("SIGTERM");
  assert.ok(logger.events.some((e) => e.level === "warn" && e.event === "shutdown_timeout"));
  assert.ok(logger.events.some((e) => e.level === "info" && e.event === "shutdown"));
});

test("createShutdown: SIGINT и SIGTERM дают одинаковое поведение", async () => {
  for (const signal of ["SIGINT", "SIGTERM"]) {
    const server = createFakeServer();
    const pool = createFakePool();
    const logger = createRecordingLogger();
    const shutdown = createShutdown({ server, pool, logger });
    await shutdown(signal);
    assert.equal(server.isClosed(), true);
    assert.equal(pool.isEnded(), true);
    const event = logger.events.find((e) => e.event === "shutdown");
    assert.equal(event.fields.signal, signal);
    assert.equal(event.fields.reason, "graceful");
  }
});

test("createShutdown: ошибка pool.end не мешает завершению", async () => {
  const server = createFakeServer();
  const pool = createFakePool({ failOnEnd: true });
  const logger = createRecordingLogger();
  const shutdown = createShutdown({ server, pool, logger });
  await shutdown("SIGTERM");
  assert.equal(server.isClosed(), true);
  assert.equal(pool.isEnded(), true);
  assert.ok(logger.events.some((e) => e.level === "error" && e.event === "shutdown_pool_error"));
  assert.ok(logger.events.some((e) => e.event === "shutdown" && e.fields.reason === "pool_error"));
});

test("createShutdown: длительность фиксируется в событии shutdown", async () => {
  const server = createFakeServer({ delayMs: 30 });
  const pool = createFakePool();
  const logger = createRecordingLogger();
  const shutdown = createShutdown({ server, pool, logger });
  await shutdown("SIGTERM");
  const event = logger.events.find((e) => e.event === "shutdown");
  assert.ok(typeof event.fields.durationMs === "number");
  assert.ok(event.fields.durationMs >= 20, `durationMs=${event.fields.durationMs}`);
});
