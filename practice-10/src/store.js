import { categories as initialCategories, tasks as initialTasks } from './data.js';

export function createStore() {
  let categories = [...initialCategories];
  let tasks = [...initialTasks];
  
  let nextId = Math.max(...tasks.map(t => t.id), 0) + 1;

  return {
    listCategories() {
      return categories;
    },
    listTasks(filters) {
      let result = [...tasks];
      if (filters.completed !== null) result = result.filter((t) => t.completed === filters.completed);
      if (filters.priority !== null) result = result.filter((t) => t.priority === filters.priority);
      if (filters.categoryId !== null) result = result.filter((t) => t.categoryId === filters.categoryId);
      if (filters.q !== '') {
        const search = filters.q.toLocaleLowerCase('ru-RU');
        result = result.filter((t) => t.title.toLocaleLowerCase('ru-RU').includes(search));
      }
      return result;
    },
    getTask(id) {
      const task = tasks.find((t) => t.id === id);
      return task ? { ...task } : null;
    },
    createTask(value) {
      const newTask = {
        id: nextId++,
        title: value.title,
        completed: false,
        priority: value.priority,
        categoryId: value.categoryId
      };
      tasks.push(newTask);
      return { ...newTask };
    },
    updateTask(id, changes) {
      const index = tasks.findIndex(t => t.id === id);
      if (index === -1) return null;
      
      tasks[index] = { ...tasks[index], ...changes, id: tasks[index].id };
      return { ...tasks[index] };
    },
    deleteTask(id) {
      const index = tasks.findIndex(t => t.id === id);
      if (index === -1) return false;
      tasks.splice(index, 1);
      return true;
    }
  };
}