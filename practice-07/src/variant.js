export const variantNumber = 3;

export function createInitialFilters() {
  // Вариант 3: Начальный фильтр "Высокий приоритет"
  return {
    q: '',
    completed: '',
    priority: 'high',
    categoryId: '',
  };
}
