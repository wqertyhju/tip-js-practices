import test from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../../src/store.js";

function createScriptedPool(steps) {
  const calls = [];
  let index = 0;
  const client = {
    async query(sql, params) {
      calls.push({ type: "query", sql, params });
      const step = steps[index++];
      if (!step) {
        return { rows: [], rowCount: 0 };
      }
      if (step instanceof Error) {
        throw step;
      }
      return step;
    },
    release() {
      calls.push({ type: "release" });
    },
  };
  return {
    calls,
    async query(sql, params) {
      calls.push({ type: "query", sql, params });
      const step = steps[index++];
      if (!step) {
        return { rows: [], rowCount: 0 };
      }
      if (step instanceof Error) {
        throw step;
      }
      return step;
    },
    async connect() {
      calls.push({ type: "connect" });
      return client;
    },
  };
}

test("store: успешный COMMIT вызывает BEGIN, COMMIT и release ровно один раз", async () => {
  const dbPool = createScriptedPool([{}, {}]);
  const store = createStore(dbPool);
  const result = await store.withTransaction(async () => "ok");
  assert.equal(result, "ok");
  const sqls = dbPool.calls.filter((c) => c.type === "query").map((c) => c.sql);
  assert.deepEqual(sqls, ["BEGIN", "COMMIT"]);
  const releases = dbPool.calls.filter((c) => c.type === "release");
  assert.equal(releases.length, 1);
});

test("store: при ошибке выполняется ROLLBACK, release ровно один раз, ошибка пробрасывается", async () => {
  const boom = new Error("boom");
  const dbPool = createScriptedPool([{}, {}]);
  const store = createStore(dbPool);
  await assert.rejects(
    store.withTransaction(async () => {
      throw boom;
    }),
    /boom/
  );
  const sqls = dbPool.calls.filter((c) => c.type === "query").map((c) => c.sql);
  assert.deepEqual(sqls, ["BEGIN", "ROLLBACK"]);
  const releases = dbPool.calls.filter((c) => c.type === "release");
  assert.equal(releases.length, 1);
});

test("store: listTasks собирает WHERE по фильтрам и параметры в правильном порядке", async () => {
  const dbPool = createScriptedPool([{ rows: [{ id: 1 }], rowCount: 1 }]);
  const store = createStore(dbPool);
  await store.listTasks({ completed: true, priority: "high", categoryId: 2 });
  const call = dbPool.calls.find((c) => c.type === "query");
  assert.match(call.sql, /WHERE completed = \$1 AND priority = \$2 AND category_id = \$3/);
  assert.deepEqual(call.params, [true, "high", 2]);
});

test("store: updateTask с пустым набором изменений возвращает null", async () => {
  const dbPool = createScriptedPool([]);
  const store = createStore(dbPool);
  const result = await store.updateTask(1, {});
  assert.equal(result, null);
  assert.equal(dbPool.calls.length, 0);
});

test("вариант 5: утечка клиента при ошибке ROLLBACK — release вызывается ровно один раз", async () => {
  const boom = new Error("database detail");
  const dbPool = createScriptedPool([{}, {}]);
  const store = createStore(dbPool);
  await assert.rejects(
    store.withTransaction(async () => {
      throw boom;
    }),
    /database detail/
  );
  const releases = dbPool.calls.filter((c) => c.type === "release");
  assert.equal(releases.length, 1, "release() должен быть вызван ровно один раз");
  const sqls = dbPool.calls.filter((c) => c.type === "query").map((c) => c.sql);
  assert.deepEqual(sqls, ["BEGIN", "ROLLBACK"]);
  assert.ok(!sqls.includes("COMMIT"), "при ошибке COMMIT не должен выполняться");
});
