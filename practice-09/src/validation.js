import { ApiError } from './errors.js';

export function parsePositiveId(raw) {
  if (!/^[1-9]\d*$/.test(raw)) {
    return null;
  }
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

export function parseFilters(searchParams) {
  const allowed = ['completed', 'priority', 'categoryId', 'q'];
  const filters = { completed: null, priority: null, categoryId: null, q: '' };
  
  // Проверка на неизвестные параметры
  for (const key of searchParams.keys()) {
    if (!allowed.includes(key)) {
      throw new ApiError(400, 'INVALID_QUERY', `Неизвестный параметр: ${key}`);
    }
  }

  // Проверка на дубликаты
  for (const key of allowed) {
    if (searchParams.getAll(key).length > 1) {
      throw new ApiError(400, 'INVALID_QUERY', `Параметр ${key} передан несколько раз`);
    }
  }

  // completed
  if (searchParams.has('completed')) {
    const val = searchParams.get('completed');
    if (val !== 'true' && val !== 'false') {
      throw new ApiError(400, 'INVALID_QUERY', 'Параметр completed должен быть true или false');
    }
    filters.completed = val === 'true';
  }

  // priority
  if (searchParams.has('priority')) {
    const val = searchParams.get('priority');
    if (!['low', 'medium', 'high'].includes(val)) {
      throw new ApiError(400, 'INVALID_QUERY', 'Неверный приоритет');
    }
    filters.priority = val;
  }

  // categoryId
  if (searchParams.has('categoryId')) {
    const val = searchParams.get('categoryId');
    if (!/^[1-9]\d*$/.test(val)) {
      throw new ApiError(400, 'INVALID_QUERY', 'Неверный формат categoryId');
    }
    filters.categoryId = Number(val);
  }

  // q
  if (searchParams.has('q')) {
    const val = searchParams.get('q').trim();
    if (val.length > 100) {
      throw new ApiError(400, 'INVALID_QUERY', 'Поисковый запрос слишком длинный');
    }
    filters.q = val;
  }

  return filters;
}