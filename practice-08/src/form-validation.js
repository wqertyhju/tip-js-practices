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