import express from 'express';
import { createRoutes } from './routes.js';
import { createWriteRoutes } from './write-routes.js';
import { errorHandler, ApiError } from './errors.js';
import { createStore } from './store.js';

export async function createApp() {
  const app = express();
  const store = createStore();

  await store.ping(); // Проверяем БД перед стартом

  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'GET, HEAD, POST, PATCH, DELETE, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Accept');
    res.set('Access-Control-Expose-Headers', 'Location');
    res.set('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') return res.status(204).end();
    next();
  });

  app.use(express.json({ limit: '16kb', strict: false }));

  const router = express.Router();
  router.use(createWriteRoutes(store));
  router.use(createRoutes(store));

  app.use('/api', router);
  app.use(errorHandler);

  return app;
}