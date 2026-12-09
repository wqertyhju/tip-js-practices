import { Router } from "express";
import { parsePositiveId, parseFilters } from "./validation.js";
import { ApiError } from "./errors.js";

export function createRoutes(store) {
  const router = Router();

  router.get("/health", (req, res) => {
    res.json({ data: { status: "ok" } });
  });

  router.get("/categories", async (req, res) => {
    const data = await store.listCategories();
    res.json({ data, meta: { total: data.length } });
  });

  router.get("/tasks", async (req, res) => {
    const url = new URL(req.originalUrl, "http://localhost");
    const filters = parseFilters(url.searchParams);
    const data = await store.listTasks(filters);
    res.json({ data, meta: { total: data.length, filters } });
  });

  router.get("/tasks/:id", async (req, res) => {
    const id = parsePositiveId(req.params.id);
    if (id === null) {
      throw new ApiError(400, "INVALID_ID", "Неверный идентификатор задачи");
    }
    const task = await store.getTask(id);
    if (!task) {
      throw new ApiError(404, "TASK_NOT_FOUND", "Задача не найдена", { id });
    }
    res.json({ data: task });
  });

  return router;
}
