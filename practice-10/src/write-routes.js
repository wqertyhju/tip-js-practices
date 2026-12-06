import { Router } from 'express';
import { ApiError } from './errors.js';
import { validateTaskInput } from './task-validation.js';

export function createWriteRoutes(store) {
  const router = Router();

  router.post('/tasks', (req, res) => {
    const categoryIds = new Set(store.listCategories().map(c => c.id));
    const value = validateTaskInput(req.body, { partial: false, categoryIds });
    const task = store.createTask(value);
    res.status(201).location(`/api/tasks/${task.id}`).json({ data: task });
  });

  router.patch('/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    const existing = store.getTask(id);
    if (!existing) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена', { id });
    }

    const categoryIds = new Set(store.listCategories().map(c => c.id));
    const value = validateTaskInput(req.body, { partial: true, categoryIds });
    
    const updated = store.updateTask(id, value);
    if (!updated) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена', { id });
    }
    
    res.json({ data: updated });
  });

  router.delete('/tasks/:id', (req, res) => {
    const id = Number(req.params.id);
    const deleted = store.deleteTask(id);
    if (!deleted) {
      throw new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена', { id });
    }
    res.status(204).end();
  });

  return router;
}