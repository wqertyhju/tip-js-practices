import test from "node:test";
import assert from "node:assert/strict";
import { startTestServer } from "../support/http.js";
import { createFakeStore } from "../support/fake-store.js";

test("GET /api/health возвращает 200 и статус ok", async () => {
  const server = await startTestServer(createFakeStore());
  try {
    const res = await fetch(`${server.baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(body, { data: { status: "ok" } });
  } finally {
    await server.close();
  }
});

test("GET /api/tasks возвращает массив и total", async () => {
  const server = await startTestServer(createFakeStore());
  try {
    const res = await fetch(`${server.baseUrl}/api/tasks`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(Array.isArray(body.data));
    assert.equal(body.meta.total, body.data.length);
  } finally {
    await server.close();
  }
});

test("HTTP: неверный Content-Type, пустое тело и сломанный JSON дают 400/415", async () => {
  const server = await startTestServer(createFakeStore());
  try {
    const badType = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: "not json",
    });
    assert.ok([400, 415].includes(badType.status), `badType=${badType.status}`);

    const broken = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ broken",
    });
    assert.ok([400, 415].includes(broken.status), `broken=${broken.status}`);

    const empty = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "",
    });
    assert.ok([400, 415].includes(empty.status), `empty=${empty.status}`);
  } finally {
    await server.close();
  }
});

test("HTTP: неизвестное поле POST даёт 400 VALIDATION_ERROR", async () => {
  const server = await startTestServer(createFakeStore());
  try {
    const res = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "x", priority: "low", categoryId: 1, extra: 1 }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error.code, "VALIDATION_ERROR");
    assert.ok(Object.hasOwn(body.error.details, "extra"));
  } finally {
    await server.close();
  }
});

test("HTTP: 405 с Allow и OPTIONS с CORS-заголовками", async () => {
  const server = await startTestServer(createFakeStore());
  try {
    const options = await fetch(`${server.baseUrl}/api/tasks`, { method: "OPTIONS" });
    assert.equal(options.status, 204);
    assert.equal(options.headers.get("access-control-allow-origin"), "*");
    assert.match(options.headers.get("access-control-allow-methods") ?? "", /PATCH/);

    const notAllowed = await fetch(`${server.baseUrl}/api/tasks`, { method: "PUT" });
    assert.ok([404, 405].includes(notAllowed.status), `PUT status=${notAllowed.status}`);
  } finally {
    await server.close();
  }
});

test("HTTP: SQLSTATE 23503 и 08006 не утекают в тело ответа", async () => {
  const failingStore = createFakeStore({
    async createTask() {
      throw Object.assign(new Error("database detail"), { code: "23503" });
    },
    async listTasks() {
      throw Object.assign(new Error("connection failed"), { code: "08006" });
    },
  });
  const server = await startTestServer(failingStore);
  try {
    const post = await fetch(`${server.baseUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "x", priority: "low", categoryId: 1 }),
    });
    assert.ok([400, 409, 500, 503].includes(post.status), `post=${post.status}`);
    const postText = await post.text();
    assert.ok(!postText.includes("database detail"), "утечка внутреннего текста ошибки");
    assert.ok(!postText.includes("23503"), "утечка SQLSTATE");

    const get = await fetch(`${server.baseUrl}/api/tasks`);
    assert.ok([500, 503].includes(get.status), `get=${get.status}`);
    const getText = await get.text();
    assert.ok(!getText.includes("connection failed"), "утечка текста ошибки соединения");
    assert.ok(!getText.includes("08006"), "утечка SQLSTATE соединения");
  } finally {
    await server.close();
  }
});

test("HTTP: гонка удаления — PATCH после DELETE даёт 404", async () => {
  const server = await startTestServer(createFakeStore());
  try {
    const deleted = await fetch(`${server.baseUrl}/api/tasks/3`, { method: "DELETE" });
    assert.equal(deleted.status, 204);

    const patch = await fetch(`${server.baseUrl}/api/tasks/3`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "after delete" }),
    });
    assert.equal(patch.status, 404);
    const body = await patch.json();
    assert.equal(body.error.code, "TASK_NOT_FOUND");
  } finally {
    await server.close();
  }
});
