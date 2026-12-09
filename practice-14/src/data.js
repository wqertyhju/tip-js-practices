export const categories = [
  { id: 1, name: "Учёба" },
  { id: 2, name: "Проект" },
  { id: 3, name: "Личное" },
];

export const tasks = [
  { id: 1, title: "Сдать ПР6", completed: true, priority: "medium", categoryId: 1 },
  { id: 4, title: "Подготовить модель задач", completed: false, priority: "high", categoryId: 2 },
  { id: 7, title: "Проверить фильтры", completed: false, priority: "low", categoryId: 1 },
  {
    id: 10,
    title: "Исправить баг с удалением",
    completed: false,
    priority: "medium",
    categoryId: 2,
  },
  { id: 13, title: "Собрать React-приложение", completed: true, priority: "high", categoryId: 1 },
  {
    id: 16,
    title: "Прочитать документацию React",
    completed: false,
    priority: "high",
    categoryId: 1,
  },
  { id: 19, title: "Купить продукты", completed: false, priority: "medium", categoryId: 3 },
  { id: 22, title: "Сделать зарядку", completed: false, priority: "low", categoryId: 3 },
  { id: 25, title: "Доработать стили", completed: true, priority: "high", categoryId: 2 },
  { id: 28, title: "Подготовиться к защите", completed: false, priority: "medium", categoryId: 1 },
  { id: 31, title: "ПРОВЕРИТЬ API", completed: true, priority: "low", categoryId: 2 },
  { id: 34, title: "ПРОВЕРИТЬ React API", completed: false, priority: "high", categoryId: 2 },
];
