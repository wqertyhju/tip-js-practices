import { ApiError } from "./errors.js";

export function validateTaskInput(value, { partial = false, categoryIds }) {
  const errors = Object.create(null);

  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Тело должно быть объектом", {
      body: "Неверный тип",
    });
  }

  const allowedFields = ["title", "priority", "categoryId", "completed"];
  const result = {};

  for (const key of Object.keys(value)) {
    if (key === "id") {
      errors.id = "Поле id назначается сервером";
    } else if (!allowedFields.includes(key)) {
      errors[key] = "Неизвестное поле";
    }
  }

  if (!partial || Object.hasOwn(value, "title")) {
    if (
      typeof value.title !== "string" ||
      value.title.trim().length === 0 ||
      value.title.length > 100
    ) {
      errors.title = "Название должно быть от 1 до 100 символов";
    } else {
      result.title = value.title.trim();
    }
  }

  if (!partial || Object.hasOwn(value, "priority")) {
    if (!["low", "medium", "high"].includes(value.priority)) {
      errors.priority = "Неверный приоритет";
    } else {
      result.priority = value.priority;
    }
  }

  if (!partial || Object.hasOwn(value, "categoryId")) {
    if (!Number.isSafeInteger(value.categoryId) || value.categoryId <= 0) {
      errors.categoryId = "Неверный формат categoryId";
    } else if (!categoryIds.has(value.categoryId)) {
      errors.categoryId = "Неизвестная категория";
    } else {
      result.categoryId = value.categoryId;
    }
  }

  if (Object.hasOwn(value, "completed")) {
    if (typeof value.completed !== "boolean") {
      errors.completed = "Должно быть boolean";
    } else {
      result.completed = value.completed;
    }
  }

  if (partial && Object.keys(result).length === 0 && Object.keys(errors).length === 0) {
    errors.body = "Пустой объект PATCH";
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, "VALIDATION_ERROR", "Данные не прошли проверку", errors);
  }

  return result;
}
