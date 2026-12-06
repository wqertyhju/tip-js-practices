export function validateTaskDraft(draft, categories) {
  const errors = {};
  let valid = true;

  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  if (title.length < 1 || title.length > 100) {
    errors.title = 'Название должно быть от 1 до 100 символов';
    valid = false;
  }

  if (!['low', 'medium', 'high'].includes(draft.priority)) {
    errors.priority = 'Некорректный приоритет';
    valid = false;
  }

  const categoryId = Number(draft.categoryId);
  const categoryExists = categories.some((c) => c.id === categoryId);
  if (!categoryExists || isNaN(categoryId)) {
    errors.categoryId = 'Выберите существующую категорию';
    valid = false;
  }

  return {
    valid,
    value: valid ? { title, priority: draft.priority, categoryId } : null,
    errors,
  };
}

export function selectTasks(tasks, filters) {
  return tasks.filter((task) => {
    if (filters.q) {
      const q = filters.q.trim().toLowerCase();
      if (!task.title.toLowerCase().includes(q)) return false;
    }
    if (filters.completed !== '') {
      const isCompleted = filters.completed === 'true';
      if (task.completed !== isCompleted) return false;
    }
    if (filters.priority !== '') {
      if (task.priority !== filters.priority) return false;
    }
    if (filters.categoryId !== '') {
      if (task.categoryId !== Number(filters.categoryId)) return false;
    }
    return true;
  });
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  return { total, completed, active: total - completed };
}

export function addTask(tasks, value, id) {
  if (!Number.isInteger(id) || id <= 0) throw new Error('ID должен быть положительным целым числом');
  if (tasks.some((t) => t.id === id)) throw new Error('Задача с таким ID уже существует');
  return [...tasks, { id, ...value, completed: false }];
}

export function updateTask(tasks, id, value) {
  return tasks.map((task) => {
    if (task.id === id) {
      return { ...task, title: value.title, priority: value.priority, categoryId: value.categoryId };
    }
    return task;
  });
}

export function toggleTask(tasks, id) {
  return tasks.map((task) => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
}

export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}
