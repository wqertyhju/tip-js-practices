import { categories as initialCategories, tasks as initialTasks } from './data.js';

export function createStore() {
  // Копируем данные, чтобы не менять оригинальный массив
  const categories = [...initialCategories];
  const tasks = [...initialTasks];

  return {
    listCategories() {
      return categories;
    },
    listTasks(filters) {
      // Логика фильтрации будет здесь
      let result = [...tasks];
      if (filters.completed !== null) {
        result = result.filter((t) => t.completed === filters.completed);
      }
      if (filters.priority !== null) {
        result = result.filter((t) => t.priority === filters.priority);
      }
      if (filters.categoryId !== null) {
        result = result.filter((t) => t.categoryId === filters.categoryId);
      }
      if (filters.q !== '') {
        const search = filters.q.toLocaleLowerCase('ru-RU');
        result = result.filter((t) => t.title.toLocaleLowerCase('ru-RU').includes(search));
      }
      return result;
    },
    getTask(id) {
      return tasks.find((t) => t.id === id) || null;
    }
  };
}