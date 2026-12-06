import express from 'express';
import { createRoutes } from './routes.js';
import { errorHandler, ApiError } from './errors.js';
import { createStore } from './store.js';

export function createApp() {
  const app = express();
  const store = createStore();

  // CORS и базовые заголовки
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Cache-Control', 'no-store');
    
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    next();
  });

  // Подключаем маршруты
  const router = createRoutes(store);
  app.use('/api', router);

  // 404 для неизвестных путей (сработает, если ни один маршрут не подошел)
  app.use((req, res, next) => {
    next(new ApiError(404, 'ROUTE_NOT_FOUND', 'Маршрут не найден'));
  });

  // Обработчик ошибок (должен быть последним)
  app.use(errorHandler);

  return app;
}