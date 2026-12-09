import test from "node:test";
import assert from "node:assert/strict";
import { parsePositiveId, parseFilters } from "../../src/validation.js";
import { ApiError } from "../../src/errors.js";

test("parsePositiveId: принимает положительные целые", () => {
  assert.equal(parsePositiveId("1"), 1);
  assert.equal(parsePositiveId("42"), 42);
});

test("parsePositiveId: отвергает 0, отрицательные, ведущие нули и мусор", () => {
  for (const raw of ["0", "-1", "01", "1.5", "abc", "", " ", "1e3"]) {
    assert.equal(parsePositiveId(raw), null, `raw=${JSON.stringify(raw)}`);
  }
});

test("parsePositiveId: отвергает слишком большие числа", () => {
  assert.equal(parsePositiveId(String(Number.MAX_SAFE_INTEGER + 1)), null);
});

test("parseFilters: неизвестный параметр даёт ApiError 400 INVALID_QUERY", () => {
  const params = new URLSearchParams("unknown=1");
  assert.throws(
    () => parseFilters(params),
    (error) => error instanceof ApiError && error.status === 400 && error.code === "INVALID_QUERY"
  );
});

test("parseFilters: дубликат параметра даёт ApiError 400 INVALID_QUERY", () => {
  const params = new URLSearchParams("priority=high&priority=low");
  assert.throws(
    () => parseFilters(params),
    (error) => error instanceof ApiError && error.status === 400 && error.code === "INVALID_QUERY"
  );
});

test("parseFilters: completed, priority, categoryId и q парсятся корректно", () => {
  const params = new URLSearchParams("completed=true&priority=high&categoryId=2&q=%20abc%20");
  const filters = parseFilters(params);
  assert.deepEqual(filters, { completed: true, priority: "high", categoryId: 2, q: "abc" });
});

test("parseFilters: пустые searchParams дают фильтры по умолчанию", () => {
  const filters = parseFilters(new URLSearchParams());
  assert.deepEqual(filters, { completed: null, priority: null, categoryId: null, q: "" });
});

test("parseFilters: неверные значения completed, priority, categoryId и q дают 400", () => {
  for (const raw of [
    "completed=yes",
    "completed=1",
    "priority=urgent",
    "priority=HIGH",
    "categoryId=0",
    "categoryId=01",
    "categoryId=-1",
    "q=" + "x".repeat(101),
  ]) {
    assert.throws(
      () => parseFilters(new URLSearchParams(raw)),
      (error) => error instanceof ApiError && error.status === 400,
      `raw=${raw}`
    );
  }
});
