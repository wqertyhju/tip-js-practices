import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(() => {
  server.close();
});

test('POST /tasks (создание)', async () => {
  const res = await fetch(`${baseUrl}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Тест', priority: 'high', categoryId: 2 })
  });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.data.title, 'Тест');
  assert.equal(body.data.id, 35);
  assert.equal(body.data.completed, false);
  assert.equal(res.headers.get('Location'), '/api/tasks/35');
});

test('PATCH /tasks/:id (частичное обновление)', async () => {
  const res = await fetch(`${baseUrl}/tasks/35`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed: true })
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.completed, true);
  assert.equal(body.data.title, 'Тест'); // Название сохранилось
});

test('DELETE /tasks/:id (удаление)', async () => {
  const res = await fetch(`${baseUrl}/tasks/35`, { method: 'DELETE' });
  assert.equal(res.status, 204);
});

test('DELETE /tasks/:id (повторное удаление -> 404)', async () => {
  const res = await fetch(`${baseUrl}/tasks/35`, { method: 'DELETE' });
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error.code, 'TASK_NOT_FOUND');
});

test('POST /tasks (ошибка валидации: неверный categoryId)', async () => {
  const res = await fetch(`${baseUrl}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Тест', priority: 'high', categoryId: 999 })
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error.code, 'VALIDATION_ERROR');
});

test('Вариант 3: Создание high, смена на low', async () => {
  // Создаем
  let res = await fetch(`${baseUrl}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Вариант 3', priority: 'high', categoryId: 2 })
  });
  let body = await res.json();
  const id = body.data.id;
  assert.equal(body.data.priority, 'high');

  // Меняем на low
  res = await fetch(`${baseUrl}/tasks/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ priority: 'low' })
  });
  body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(body.data.priority, 'low');
});