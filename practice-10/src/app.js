import express from 'express';
import { createRoutes } from './routes.js';
import { createWriteRoutes } from './write-routes.js';
import { errorHandler, ApiError } from './errors.js';
import { createStore } from './store.js';

export function createApp() {
  const app = express();
  const store = createStore();

  // CORS
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, HEAD, POST, PATCH, DELETE, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Accept');
    res.set('Access-Control-Expose-Headers', 'Location');
    res.set('Cache-Control', 'no-store');
    
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    next();
  });

  // Парсер JSON
  app.use(express.json({ limit: '16kb', strict: false }));

  // Создаем единый роутер
  const router = express.Router();

  // 1. Маршруты записи
  router.use(createWriteRoutes(store));
  
  // 2. Маршруты чтения
  router.use(createRoutes(store));

  // 3. Обработка 404 для неизвестных путей
  router.use((req, res, next) => {
    next(new ApiError(404, 'ROUTE_NOT_FOUND', 'Маршрут не найден'));
  });

  // 4. Обработка 405 для известных путей (если метод не совпал ни с одним выше)
  app.use('/api', (req, res, next) => {
    // Если запрос дошел сюда, значит ни GET, ни POST/PATCH/DELETE не подошли.
    // Проверяем, известен ли путь.
    const knownPaths = ['/api/health', '/api/categories', '/api/tasks'];
    const isTaskId = req.path.startsWith('/api/tasks/');
    
    if (knownPaths.includes(req.path) || isTaskId) {
      let allow = 'GET, HEAD, OPTIONS';
      if (req.path === '/api/tasks' || isTaskId) {
        allow = 'GET, HEAD, POST, PATCH, DELETE, OPTIONS';
      }
      res.set('Allow', allow);
      return next(new ApiError(405, 'METHOD_NOT_ALLOWED', 'Метод не поддерживается'));
    }
    next();
  });

  // Подключаем роутер
  app.use('/api', router);

  // Обработчик ошибок
  app.use(errorHandler);

  return app;
}