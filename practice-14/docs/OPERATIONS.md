# Операции

## Запуск

- Локально: `npm ci`, `.env`, `npm run db:prepare`, `npm start`.
- Docker: `docker compose up --build -d`.

## Готовность

- `GET /api/health/live` — процесс принимает HTTP.
- `GET /api/health/ready` — БД доступна, 503 при отказе.

## Безопасная остановка

- Локально: `Ctrl+C` (SIGINT).
- Docker: `docker compose down`.
- Время shutdown ограничено 10 секундами, пул закрывается в `finally`.

## Диагностика

- Логи: JSON-строки, искать по `requestId`.
- `docker compose ps` — статус сервисов.
- `docker compose logs --tail=100 api` — логи API.
- `npm run smoke` — быстрая проверка.

## Симптом → проверка → действие

1. API не отвечает → `docker compose ps` → проверить, что `api` в состоянии `running`, иначе `docker compose logs api`.
2. ready = 503 → `docker compose exec db pg_isready -U tip_app` → перезапустить `db`, дождаться healthcheck.
3. Ошибка подключения к БД → проверить `DATABASE_URL` в `.env` (не публиковать) → перезапустить API.
4. Медленные запросы → искать `http_slow_request` в логах → проверить `SLOW_REQUEST_MS`.
5. Порт занят → изменить `API_PORT` → перезапустить.

## Резервное копирование и восстановление

Учебная база. Резервная копия:

    docker compose exec db pg_dump -U tip_app tip_tasks > backup.sql

Восстановление:

    docker compose exec -T db psql -U tip_app tip_tasks < backup.sql

Команды удаления данных (`docker compose down -v`) применяются только к осознанно выбранному учебному проекту.

## Ограничения

- Одна машина, без кластера и балансировщика.
- TLS и домен не настраиваются.
