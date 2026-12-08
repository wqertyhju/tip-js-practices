import test from "node:test";
import assert from "node:assert/strict";
import { validateTaskInput } from "../../src/task-validation.js";
import { ApiError } from "../../src/errors.js";

const categoryIds = new Set([1, 2, 3]);

function isApiError(error, code = "VALIDATION_ERROR") {
  return error instanceof ApiError && error.status === 400 && error.code === code;
}

test("validateTaskInput: корректный POST возвращает нормализованные поля", () => {
  const value = validateTaskInput(
    { title: "  Новая задача  ", priority: "high", categoryId: 1 },
    { partial: false, categoryIds }
  );
  assert.deepEqual(value, { title: "Новая задача", priority: "high", categoryId: 1 });
});

test("validateTaskInput: корректный PATCH с completed возвращает только переданные поля", () => {
  const value = validateTaskInput({ completed: true }, { partial: true, categoryIds });
  assert.deepEqual(value, { completed: true });
});

test("validateTaskInput: null, массив, строка и число вместо объекта дают ApiError", () => {
  for (const bad of [null, undefined, [], "text", 42, true]) {
    assert.throws(
      () => validateTaskInput(bad, { partial: false, categoryIds }),
      (error) => isApiError(error),
      `bad=${JSON.stringify(bad)}`
    );
  }
});

test("validateTaskInput: обязательные и неизвестные поля POST дают ApiError", () => {
  assert.throws(
    () => validateTaskInput({ priority: "high", categoryId: 1 }, { partial: false, categoryIds }),
    (error) => isApiError(error) && Object.hasOwn(error.details, "title")
  );
  assert.throws(
    () =>
      validateTaskInput(
        { title: "x", priority: "high", categoryId: 1, extra: 1 },
        { partial: false, categoryIds }
      ),
    (error) => isApiError(error) && Object.hasOwn(error.details, "extra")
  );
  assert.throws(
    () =>
      validateTaskInput(
        { title: "x", priority: "high", categoryId: 1, id: 99 },
        { partial: false, categoryIds }
      ),
    (error) => isApiError(error) && Object.hasOwn(error.details, "id")
  );
});

test("validateTaskInput: пустой PATCH и несуществующая категория дают ApiError", () => {
  assert.throws(
    () => validateTaskInput({}, { partial: true, categoryIds }),
    (error) => isApiError(error) && Object.hasOwn(error.details, "body")
  );
  assert.throws(
    () => validateTaskInput({ title: "x", categoryId: 999 }, { partial: true, categoryIds }),
    (error) => isApiError(error) && Object.hasOwn(error.details, "categoryId")
  );
});

test("validateTaskInput: границы title, priority, completed и categoryId", () => {
  const good = (value) => validateTaskInput(value, { partial: false, categoryIds });
  const bad = (value) => {
    assert.throws(
      () => validateTaskInput(value, { partial: false, categoryIds }),
      (error) => isApiError(error),
      `value=${JSON.stringify(value)}`
    );
  };

  assert.equal(good({ title: "A", priority: "low", categoryId: 1 }).title, "A");
  assert.equal(
    good({ title: "A".repeat(100), priority: "medium", categoryId: 2 }).title.length,
    100
  );
  bad({ title: "", priority: "low", categoryId: 1 });
  bad({ title: "   ", priority: "low", categoryId: 1 });
  bad({ title: "A".repeat(101), priority: "low", categoryId: 1 });
  bad({ title: "x", priority: "urgent", categoryId: 1 });
  bad({ title: "x", priority: "HIGH", categoryId: 1 });
  bad({ title: "x", priority: "low", categoryId: 0 });
  bad({ title: "x", priority: "low", categoryId: 1.5 });
  bad({ title: "x", priority: "low", categoryId: 4 });
  bad({ title: "x", priority: "low", categoryId: 1, completed: "true" });

  const withCompleted = good({ title: "x", priority: "low", categoryId: 1, completed: true });
  assert.equal(withCompleted.completed, true);
});
