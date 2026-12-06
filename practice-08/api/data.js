export const categories = [
  { id: 1, name: 'Учёба' },
  { id: 2, name: 'Проект' },
  { id: 3, name: 'Личное' },
];

export const initialTasks = [
  { id: 1, title: 'Сдать ПР6', completed: true, priority: 'high', categoryId: 1 },
  { id: 3, title: 'Подготовить модель задач', completed: false, priority: 'high', categoryId: 2 },
  { id: 4, title: 'Написать тесты', completed: true, priority: 'medium', categoryId: 1 },
  { id: 6, title: 'Собрать React-приложение', completed: false, priority: 'high', categoryId: 2 },
  { id: 7, title: 'Проверить фильтры', completed: false, priority: 'low', categoryId: 1 },
  { id: 9, title: 'Выпить кофе', completed: true, priority: 'low', categoryId: 3 },
  { id: 10, title: 'Исправить баг с удалением', completed: false, priority: 'medium', categoryId: 2 },
  { id: 12, title: 'Прочитать документацию React', completed: false, priority: 'medium', categoryId: 1 },
  { id: 15, title: 'Купить продукты', completed: true, priority: 'low', categoryId: 3 },
  { id: 18, title: 'Сделать зарядку', completed: true, priority: 'medium', categoryId: 3 },
  { id: 21, title: 'Доработать стили', completed: false, priority: 'low', categoryId: 2 },
  { id: 24, title: 'Подготовиться к защите', completed: false, priority: 'high', categoryId: 1 },
];

export let tasks = JSON.parse(JSON.stringify(initialTasks));

export function resetData() {
  tasks = JSON.parse(JSON.stringify(initialTasks));
}