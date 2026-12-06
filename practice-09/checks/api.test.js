import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

let server;
let baseUrl;

test.before(async () => {
  const app = createApp();
  server = app.listen(0); // Случайный свободный порт
  await new Promise(resolve => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(() => {
  server.close();
});

test('GET /health', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, { data: { status: 'ok' } });
});

test('GET /categories', async () => {
  const res = await fetch(`${baseUrl}/categories`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.length, 3);
  assert.equal(body.meta.total, 3);
});

test('GET /tasks (Вариант 3: priority=high)', async () => {
  const res = await fetch(`${baseUrl}/tasks?priority=high`);
  assert.equal(res.status, 200);
  const body = await res.json();
  const ids = body.data.map(t => t.id);
  assert.deepEqual(ids, [4, 13, 16, 25, 34]);
  assert.equal(body.meta.total, 5);
});

test('GET /tasks (Ошибка: priority=urgent)', async () => {
  const res = await fetch(`${baseUrl}/tasks?priority=urgent`);
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error.code, 'INVALID_QUERY');
});

test('GET /tasks (Ошибка: дубликат параметра)', async () => {
  const res = await fetch(`${baseUrl}/tasks?q=a&q=b`);
  assert.equal(res.status, 400);
});

test('GET /tasks/:id (успех)', async () => {
  const res = await fetch(`${baseUrl}/tasks/4`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.id, 4);
});

test('GET /tasks/:id (не найдено)', async () => {
  const res = await fetch(`${baseUrl}/tasks/2`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error.code, 'TASK_NOT_FOUND');
  assert.deepEqual(body.error.details, { id: 2 });
});

test('GET /tasks/:id (неверный id)', async () => {
  const res = await fetch(`${baseUrl}/tasks/4abc`);
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error.code, 'INVALID_ID');
});

test('POST /tasks (405 Method Not Allowed)', async () => {
  const res = await fetch(`${baseUrl}/tasks`, { method: 'POST' });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get('Allow'), 'GET, HEAD, OPTIONS');
});

test('GET /unknown (404 Route Not Found)', async () => {
  const res = await fetch(`${baseUrl}/unknown`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
});