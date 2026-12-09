import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pool } from "../../src/db.js";
import { createStore } from "../../src/store.js";

const store = createStore();

async function applySql(file) {
  const sql = await readFile(file, "utf8");
  await pool.query(sql);
}

test.before(async () => {
  await applySql("sql/schema.sql");
});

test.after(async () => {
  await pool.end();
});

test("DB: ping отвечает без ошибок", async () => {
  await store.ping();
});

test("DB: полный CRUD на реальной базе с восстановлением seed", async () => {
  await applySql("sql/seed.sql");
  try {
    const created = await store.createTask({ title: "DB test", priority: "high", categoryId: 1 });
    assert.ok(created.id);
    const found = await store.getTask(created.id);
    assert.equal(found.title, "DB test");
    const updated = await store.updateTask(created.id, { completed: true });
    assert.equal(updated.completed, true);
    const deleted = await store.deleteTask(created.id);
    assert.equal(deleted, true);
  } finally {
    await applySql("sql/seed.sql");
  }
});

test("DB: категория из category_id AS categoryId приходит в camelCase", async () => {
  await applySql("sql/seed.sql");
  const tasks = await store.listTasks({ completed: null, priority: null, categoryId: null });
  assert.ok(tasks.length > 0);
  for (const task of tasks) {
    assert.ok(Object.hasOwn(task, "categoryId"));
  }
});
