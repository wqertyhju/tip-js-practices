const SEED_CATEGORIES = [
  { id: 1, name: "Учёба" },
  { id: 2, name: "Работа" },
  { id: 3, name: "Дом" },
];

const SEED_TASKS = [
  { id: 1, title: "Изучить node:test", completed: true, priority: "high", categoryId: 1 },
  { id: 2, title: "Написать модульные тесты", completed: false, priority: "high", categoryId: 1 },
  { id: 3, title: "Проверить HTTP-контракт", completed: false, priority: "medium", categoryId: 2 },
  { id: 4, title: "Настроить ESLint", completed: true, priority: "low", categoryId: 2 },
  { id: 5, title: "Прогнать покрытие", completed: false, priority: "medium", categoryId: 1 },
];

function clone(value) {
  return value === null || value === undefined ? value : structuredClone(value);
}

export function createFakeStore(overrides = {}) {
  let categories = clone(SEED_CATEGORIES);
  let tasks = clone(SEED_TASKS);
  let nextId = Math.max(0, ...tasks.map((t) => t.id)) + 1;

  const store = {
    async ping() {
      return { ok: true };
    },
    async listCategories() {
      return clone(categories);
    },
    async listTasks(filters = {}) {
      const { completed = null, priority = null, categoryId = null } = filters;
      return clone(
        tasks.filter((task) => {
          if (completed !== null && task.completed !== completed) {
            return false;
          }
          if (priority !== null && task.priority !== priority) {
            return false;
          }
          if (categoryId !== null && task.categoryId !== categoryId) {
            return false;
          }
          return true;
        })
      );
    },
    async getTask(id) {
      return clone(tasks.find((task) => task.id === id) ?? null);
    },
    async createTask(value) {
      const task = {
        id: nextId++,
        title: value.title,
        completed: false,
        priority: value.priority ?? "medium",
        categoryId: value.categoryId ?? null,
      };
      tasks.push(task);
      return clone(task);
    },
    async updateTask(id, changes) {
      const index = tasks.findIndex((task) => task.id === id);
      if (index === -1) {
        return null;
      }
      const allowed = ["title", "completed", "priority", "categoryId"];
      for (const key of allowed) {
        if (Object.hasOwn(changes, key)) {
          tasks[index][key] = changes[key];
        }
      }
      return clone(tasks[index]);
    },
    async deleteTask(id) {
      const before = tasks.length;
      tasks = tasks.filter((task) => task.id !== id);
      return before - tasks.length === 1;
    },
    async resetTasks() {
      categories = clone(SEED_CATEGORIES);
      tasks = clone(SEED_TASKS);
      nextId = Math.max(0, ...tasks.map((t) => t.id)) + 1;
    },
  };

  return Object.assign(store, overrides);
}
