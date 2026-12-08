import test from "node:test";
import assert from "node:assert/strict";
import { readConfig } from "../../src/config.js";

const baseEnv = {
  API_PORT: "5505",
  DATABASE_URL: "postgresql://tip_app:secret@127.0.0.1:5432/tip_tasks_test",
  ENABLE_DEBUG_RESET: "true",
};

test("readConfig: возвращает нормализованную конфигурацию", () => {
  const config = readConfig(baseEnv);
  assert.equal(config.apiPort, 5505);
  assert.equal(config.databaseUrl, baseEnv.DATABASE_URL);
  assert.equal(config.enableDebugReset, true);
});

test("readConfig: порт по умолчанию 5505, если API_PORT не задан", () => {
  const config = readConfig({ DATABASE_URL: baseEnv.DATABASE_URL });
  assert.equal(config.apiPort, 5505);
  assert.equal(config.enableDebugReset, false);
});

test("readConfig: отсутствующий и пробельный DATABASE_URL дают ошибку", () => {
  assert.throws(() => readConfig({ API_PORT: "5505" }), /DATABASE_URL/);
  assert.throws(() => readConfig({ API_PORT: "5505", DATABASE_URL: "" }), /DATABASE_URL/);
  assert.throws(() => readConfig({ API_PORT: "5505", DATABASE_URL: "   " }), /DATABASE_URL/);
});

test("readConfig: нечисловой порт и границы 1024–65535 дают ошибку", () => {
  const db = { DATABASE_URL: baseEnv.DATABASE_URL };
  assert.throws(() => readConfig({ ...db, API_PORT: "abc" }), /API_PORT/);
  assert.throws(() => readConfig({ ...db, API_PORT: "10.5" }), /API_PORT/);
  assert.throws(() => readConfig({ ...db, API_PORT: "1023" }), /1024/);
  assert.throws(() => readConfig({ ...db, API_PORT: "65536" }), /65535/);
  assert.equal(readConfig({ ...db, API_PORT: "1024" }).apiPort, 1024);
  assert.equal(readConfig({ ...db, API_PORT: "65535" }).apiPort, 65535);
});

test("readConfig: ENABLE_DEBUG_RESET принимает только true и false", () => {
  const db = { DATABASE_URL: baseEnv.DATABASE_URL };
  assert.equal(readConfig({ ...db, ENABLE_DEBUG_RESET: "true" }).enableDebugReset, true);
  assert.equal(readConfig({ ...db, ENABLE_DEBUG_RESET: "false" }).enableDebugReset, false);
  assert.equal(readConfig(db).enableDebugReset, false);
  assert.throws(() => readConfig({ ...db, ENABLE_DEBUG_RESET: "1" }), /ENABLE_DEBUG_RESET/);
  assert.throws(() => readConfig({ ...db, ENABLE_DEBUG_RESET: "yes" }), /ENABLE_DEBUG_RESET/);
});
