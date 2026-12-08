import { Router } from "express";
import { ApiError } from "./errors.js";
import { validateTaskInput } from "./task-validation.js";

export function createWriteRoutes(store) {
  const router = Router();

  router.post("/tasks", async (req, res) => {
    const categories = await store.listCategories();
    const categoryIds = new Set(categories.map((c) => c.id));
    const value = validateTaskInput(req.body, { partial: false, categoryIds });
    const task = await store.createTask(value);
    res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
  });

  router.patch("/tasks/:id", async (req, res) => {
    const id = Number(req.params.id);
    const existing = await store.getTask(id);
    if (!existing) {
      throw new ApiError(404, "TASK_NOT_FOUND", "Задача не найдена", { id });
    }

    const categories = await store.listCategories();
    const categoryIds = new Set(categories.map((c) => c.id));
    const value = validateTaskInput(req.body, { partial: true, categoryIds });

    const updated = await store.updateTask(id, value);
    if (!updated) {
      throw new ApiError(404, "TASK_NOT_FOUND", "Задача не найдена", { id });
    }

    res.json({ data: updated });
  });

  router.delete("/tasks/:id", async (req, res) => {
    const id = Number(req.params.id);
    const deleted = await store.deleteTask(id);
    if (!deleted) {
      throw new ApiError(404, "TASK_NOT_FOUND", "Задача не найдена", { id });
    }
    res.status(204).end();
  });

  return router;
}
