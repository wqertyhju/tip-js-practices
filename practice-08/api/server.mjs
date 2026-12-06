import http from 'node:http';
import { categories, tasks, resetData } from './data.js';

const PORT = process.env.PORT || 5505;

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname;

  const sendJSON = (status, data) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
  };

  // Чтение тела запроса
  const readBody = () => new Promise((resolve) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => resolve(body ? JSON.parse(body) : {}));
  });

  // 1. Health check
  if (path === '/api/health' && req.method === 'GET') {
    return sendJSON(200, { data: { status: 'ok' } });
  }

  // 2. Сброс данных
  if (path === '/api/debug/reset' && req.method === 'POST') {
    resetData();
    return sendJSON(200, { data: { reset: true, total: tasks.length } });
  }

  // 3. Категории
  if (path === '/api/categories' && req.method === 'GET') {
    return sendJSON(200, { data: categories, meta: { total: categories.length } });
  }

  // 4. Получить задачи
  if (path === '/api/tasks' && req.method === 'GET') {
    let filtered = [...tasks];
    const q = url.searchParams.get('q');
    const completed = url.searchParams.get('completed');
    const priority = url.searchParams.get('priority');
    const categoryId = url.searchParams.get('categoryId');

    if (q) filtered = filtered.filter(t => t.title.toLowerCase().includes(q.toLowerCase()));
    if (completed !== null) filtered = filtered.filter(t => String(t.completed) === completed);
    if (priority) filtered = filtered.filter(t => t.priority === priority);
    if (categoryId) filtered = filtered.filter(t => t.categoryId === Number(categoryId));

    return sendJSON(200, { data: filtered, meta: { total: filtered.length } });
  }

  // 5. Создать задачу
  if (path === '/api/tasks' && req.method === 'POST') {
    readBody().then(data => {
      const newId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
      const newTask = { id: newId, ...data, completed: false };
      tasks.push(newTask);
      sendJSON(201, { data: newTask });
    }).catch(() => sendJSON(400, { error: { code: 'BAD_REQUEST', message: 'Invalid JSON' } }));
    return;
  }

  // 6. Работа с конкретной задачей
  const taskMatch = path.match(/^\/api\/tasks\/(\d+)$/);
  if (taskMatch) {
    const id = Number(taskMatch[1]);
    const taskIndex = tasks.findIndex(t => t.id === id);
    
    if (taskIndex === -1) {
      return sendJSON(404, { error: { code: 'NOT_FOUND', message: 'Task not found' } });
    }

    if (req.method === 'GET') {
      return sendJSON(200, { data: tasks[taskIndex] });
    }

    if (req.method === 'PATCH') {
      readBody().then(data => {
        tasks[taskIndex] = { ...tasks[taskIndex], ...data };
        sendJSON(200, { data: tasks[taskIndex] });
      }).catch(() => sendJSON(400, { error: { code: 'BAD_REQUEST', message: 'Invalid JSON' } }));
      return;
    }

    if (req.method === 'DELETE') {
      tasks.splice(taskIndex, 1);
      res.writeHead(204);
      return res.end();
    }
  }

  sendJSON(404, { error: { code: 'NOT_FOUND', message: 'Route not found' } });
});

server.listen(PORT, () => {
  console.log(`API server running at http://127.0.0.1:${PORT}/api`);
});