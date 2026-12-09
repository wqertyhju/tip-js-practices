import test from "node:test";
import assert from "node:assert/strict";
import { startTestServer } from "../support/http.js";
import { createFakeStore } from "../support/fake-store.js";

test("GET /api/health/live возвращает 200 и status ok", async () => {
  const server = await startTestServer(createFakeStore());
  try {
    const res = await fetch(`${server.baseUrl}/api/health/live`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { status: "ok" });
  } finally {
    await server.close();
  }
});

test("GET /api/health/ready возвращает 200, ready и version", async () => {
  const server = await startTestServer(createFakeStore(), { releaseVersion: "1.0.0" });
  try {
    const res = await fetch(`${server.baseUrl}/api/health/ready`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { status: "ready", version: "1.0.0" });
  } finally {
    await server.close();
  }
});

test("GET /api/health/ready возвращает 503 и not_ready при отказе БД", async () => {
  const store = createFakeStore({
    async ping() {
      throw new Error("database connection failed");
    },
  });
  const server = await startTestServer(store, { releaseVersion: "1.0.0" });
  try {
    const res = await fetch(`${server.baseUrl}/api/health/ready`);
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.deepEqual(body, { status: "not_ready", version: "1.0.0" });
  } finally {
    await server.close();
  }
});

test("GET /api/health/ready не утекает SQLSTATE, адрес, пароль или стек", async () => {
  const leak = Object.assign(new Error("password=secret host=db.internal"), {
    code: "08006",
    stack: "Error: secret stack",
  });
  const store = createFakeStore({
    async ping() {
      throw leak;
    },
  });
  const server = await startTestServer(store, { releaseVersion: "1.0.0" });
  try {
    const res = await fetch(`${server.baseUrl}/api/health/ready`);
    assert.equal(res.status, 503);
    const text = await res.text();
    for (const secret of ["08006", "password", "secret", "host=db.internal", "stack"]) {
      assert.ok(!text.includes(secret), `ответ содержит запрещённую подстроку: ${secret}`);
    }
    const body = JSON.parse(text);
    assert.deepEqual(body, { status: "not_ready", version: "1.0.0" });
  } finally {
    await server.close();
  }
});

test("GET /api/health/live не зависит от БД, даже если store.ping падает", async () => {
  const store = createFakeStore({
    async ping() {
      throw new Error("database down");
    },
  });
  const server = await startTestServer(store);
  try {
    const res = await fetch(`${server.baseUrl}/api/health/live`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { status: "ok" });
  } finally {
    await server.close();
  }
});
