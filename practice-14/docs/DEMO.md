# Демонстрация (8–10 минут)

## 0:00–1:00 Версия и архитектура

- `git log -1 --oneline`, `git tag --list`, `git status --short`.
- Схема: API ↔ PostgreSQL, health, logger, lifecycle.

## 1:00–2:00 Воспроизводимый запуск

    docker compose up --build -d
    docker compose ps
    npm run smoke

## 2:00–4:00 Основной сценарий

- `POST /api/tasks` создать задачу.
- `GET /api/tasks` прочитать.
- `PATCH /api/tasks/:id` изменить.
- `GET /api/tasks?priority=high` фильтр.

## 4:00–5:00 Ошибка и безопасность

- `POST /api/tasks` с неизвестным полем → 400 `VALIDATION_ERROR`, без утечек.
- `POST /api/tasks` с битым JSON → 400 `INVALID_JSON`.

## 5:00–6:00 Постоянство

- `docker compose restart api`.
- Повторно `GET /api/tasks/:id` — данные на месте (named volume).

## 6:00–7:00 Логи

- Показать `X-Request-Id` в ответе.
- Найти ту же запись в `docker compose logs api` (JSON).
- Показать, что `password`/`authorization` → `[REDACTED]`.

## 7:00–8:00 Качество и CI

- `npm run quality` — зелёный.
- GitHub Actions → последний запуск `quality` — зелёный.

## 8:00–9:00 Вариант 5

- `SLOW_REQUEST_MS=1` → запрос попадает в `http_slow_request` на уровне `warn`.
- Тест `вариант 5: медленный запрос пишется на уровне warn`.

## Запасной сценарий

- Ссылка на зелёный CI.
- Короткий smoke из `npm run smoke`.
- Команда повторного запуска из README.
