import test from 'node:test';
import assert from 'node:assert/strict';
import { 
  validateTaskDraft, selectTasks, getTaskStats, 
  addTask, updateTask, toggleTask, removeTask 
} from '../src/domain/task-service.js';
import { categories, initialTasks } from '../src/data.js';

test('Валидация: успешный черновик', () => {
  const draft = { title: '  Новая задача  ', priority: 'medium', categoryId: '2' };
  const res = validateTaskDraft(draft, categories);
  assert.equal(res.valid, true);
  assert.equal(res.value.title, 'Новая задача');
  assert.equal(res.value.categoryId, 2);
});

test('Валидация: пустое название', () => {
  const res = validateTaskDraft({ title: '   ', priority: 'low', categoryId: '1' }, categories);
  assert.equal(res.valid, false);
  assert.ok(res.errors.title);
});

test('Валидация: неверный ID категории', () => {
  const res = validateTaskDraft({ title: 'A', priority: 'low', categoryId: '999' }, categories);
  assert.equal(res.valid, false);
  assert.ok(res.errors.categoryId);
});

test('Фильтры: поиск и приоритет', () => {
  const filters = { q: 'задач', completed: '', priority: 'high', categoryId: '' };
  const res = selectTasks(initialTasks, filters);
  assert.equal(res.length, 1);
  assert.equal(res[0].title, 'Подготовить модель задач');
});

test('Фильтры: выполненные и категория', () => {
  const filters = { q: '', completed: 'true', priority: '', categoryId: '1' };
  const res = selectTasks(initialTasks, filters);
  assert.equal(res.length, 2);
});

test('Статистика: подсчет', () => {
  const stats = getTaskStats(initialTasks);
  assert.equal(stats.total, 12);
  assert.equal(stats.completed, 5);
  assert.equal(stats.active, 7);
});

test('Добавление задачи', () => {
  const newTask = { title: 'Тест', priority: 'high', categoryId: 1 };
  const res = addTask(initialTasks, newTask, 99);
  assert.equal(res.length, 13);
  assert.equal(res[12].id, 99);
  assert.equal(res[12].completed, false);
  assert.equal(initialTasks.length, 12); // Проверка иммутабельности
});

test('Обновление задачи', () => {
  const newVal = { title: 'Обновлено', priority: 'low', categoryId: 3 };
  const res = updateTask(initialTasks, 1, newVal);
  assert.equal(res.find(t => t.id === 1).title, 'Обновлено');
  assert.equal(res.find(t => t.id === 1).completed, true); // Статус сохранился
});

test('Переключение статуса', () => {
  const res = toggleTask(initialTasks, 1);
  assert.equal(res.find(t => t.id === 1).completed, false);
});

test('Удаление задачи', () => {
  const res = removeTask(initialTasks, 1);
  assert.equal(res.length, 11);
  assert.equal(res.find(t => t.id === 1), undefined);
});
