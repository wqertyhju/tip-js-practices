import test from "node:test";
import assert from "node:assert/strict";
import { readConfig } from "../../src/config.js";

const baseEnv = {
  API_HOST: "127.0.0.1",
  API_PORT: "5505",
  DATABASE_URL: "postgresql://tip_app:secret@127.0.0.1:5432/tip_tasks_test",
  NODE_ENV: "test",
  LOG_LEVEL: "info",
  RELEASE_VERSION: "1.0.0",
};

test("readConfig: возвращает все поля релизной конфигурации", () => {
  const config = readConfig(baseEnv);
  assert.equal(config.host, "127.0.0.1");
  assert.equal(config.port, 5505);
  assert.equal(config.connectionString, baseEnv.DATABASE_URL);
  assert.equal(config.environment, "test");
  assert.equal(config.logLevel, "info");
  assert.equal(config.releaseVersion, "1.0.0");
});

test("readConfig: NODE_ENV=production и ENABLE_DEBUG_RESET=true дают отказ", () => {
  assert.throws(
    () =>
      readConfig({
        ...baseEnv,
        NODE_ENV: "production",
        ENABLE_DEBUG_RESET: "true",
      }),
    /ENABLE_DEBUG_RESET=true запрещён в production/
  );
  assert.doesNotThrow(() =>
    readConfig({ ...baseEnv, NODE_ENV: "production", ENABLE_DEBUG_RESET: "false" })
  );
});

test("readConfig: LOG_LEVEL принимает только debug/info/warn/error", () => {
  for (const level of ["debug", "info", "warn", "error"]) {
    assert.equal(readConfig({ ...baseEnv, LOG_LEVEL: level }).logLevel, level);
  }
  for (const bad of ["verbose", "INFO", " high "]) {
    assert.throws(() => readConfig({ ...baseEnv, LOG_LEVEL: bad }), /LOG_LEVEL/);
  }
  assert.equal(readConfig({ ...baseEnv, LOG_LEVEL: "" }).logLevel, "info");
  assert.equal(readConfig({ ...baseEnv, LOG_LEVEL: undefined }).logLevel, "info");
});

test("readConfig: RELEASE_VERSION — 1–64 символа, только допустимые символы", () => {
  assert.equal(readConfig({ ...baseEnv, RELEASE_VERSION: "1.0.0" }).releaseVersion, "1.0.0");
  assert.equal(
    readConfig({ ...baseEnv, RELEASE_VERSION: "0.0.0-local" }).releaseVersion,
    "0.0.0-local"
  );
  assert.equal(
    readConfig({ ...baseEnv, RELEASE_VERSION: "A".repeat(64) }).releaseVersion,
    "A".repeat(64)
  );
  assert.throws(
    () => readConfig({ ...baseEnv, RELEASE_VERSION: "A".repeat(65) }),
    /RELEASE_VERSION/
  );
  assert.throws(() => readConfig({ ...baseEnv, RELEASE_VERSION: "1.0.0 beta" }), /RELEASE_VERSION/);
  assert.throws(() => readConfig({ ...baseEnv, RELEASE_VERSION: "1.0.0!" }), /RELEASE_VERSION/);
});

test("readConfig: API_HOST непустой, без пробелов, не длиннее 255", () => {
  assert.equal(readConfig({ ...baseEnv, API_HOST: "0.0.0.0" }).host, "0.0.0.0");
  assert.equal(readConfig({ ...baseEnv, API_HOST: "localhost" }).host, "localhost");
  assert.equal(readConfig({ ...baseEnv, API_HOST: "  " }).host, "127.0.0.1");
  assert.equal(readConfig({ ...baseEnv, API_HOST: "" }).host, "127.0.0.1");
  assert.throws(() => readConfig({ ...baseEnv, API_HOST: "a b" }), /API_HOST/);
  assert.throws(() => readConfig({ ...baseEnv, API_HOST: "A".repeat(256) }), /API_HOST/);
});
