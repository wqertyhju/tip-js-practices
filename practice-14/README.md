# Практическая работа № 14. Подготовка релиза

## Автор и вариант

- Имя: Петренко Владимир
- Группа: ЭФБО-17-25
- Номер в журнале: 19 → ((19 − 1) % 14) + 1 = 5
- Вариант 5: записывать медленные запросы на уровне `warn` при настраиваемом пороге

## Что это

Финальный релиз учебного API задач на Express + PostgreSQL. Версия 1.0.0.

Возможности:

- CRUD задач и категорий;
- фильтры `completed`, `priority`, `categoryId`, `q`;
- health-эндпоинты `/api/health/live` и `/api/health/ready`;
- JSON-логи с `X-Request-Id` и редактированием секретов;
- корректное завершение по SIGINT/SIGTERM;
- Docker Compose (API + PostgreSQL);
- CI с PostgreSQL service и сборкой образа.

## Требования

- Node.js 24.x
- npm 11.x
- PostgreSQL 18.x (локально или через Docker Compose)
- Docker Engine + Docker Compose v2

## Переменные окружения

| Переменная         | По умолчанию | Ограничение                               |
| ------------------ | ------------ | ----------------------------------------- |
| API_HOST           | 127.0.0.1    | непустая строка без пробелов, ≤ 255       |
| API_PORT           | 5505         | целое 1024–65535                          |
| DATABASE_URL       | —            | обязательная непустая строка              |
| ENABLE_DEBUG_RESET | false        | true/false; в production запрещён `true`  |
| NODE_ENV           | development  | development / test / production           |
| LOG_LEVEL          | info         | debug / info / warn / error               |
| RELEASE_VERSION    | 0.0.0-local  | 1–64 символа: буквы, цифры, `.`, `_`, `-` |
| SLOW_REQUEST_MS    | 1000         | целое ≥ 0, порог медленного запроса       |

Секреты (`DATABASE_URL`, пароли) в Git не публикуются. `.env.example` — шаблон без реальных значений.

## Быстрый запуск (локально)

    npm ci
    Copy-Item .env.example .env
    # отредактируйте .env: DATABASE_URL на свою учебную базу
    npm run db:prepare
    npm start
    npm run smoke

## Запуск через Docker Compose

    docker compose up --build -d
    docker compose ps
    docker compose logs --tail=50 api
    npm run smoke
    docker compose down

`docker compose down -v` удаляет named volume с данными. Обычная остановка — `docker compose down`.

## Эндпоинты

- `GET /api/health/live` — 200 `{status:"ok"}`, не зависит от БД
- `GET /api/health/ready` — 200 `{status:"ready", version}` или 503 `{status:"not_ready", version}`
- `GET /api/tasks` — список с фильтрами
- `GET /api/tasks/:id` — задача
- `POST /api/tasks` — создание (201)
- `PATCH /api/tasks/:id` — обновление
- `DELETE /api/tasks/:id` — удаление (204)
- `GET /api/categories` — категории

## Команды

- `npm test` — unit + HTTP-интеграция
- `npm run test:coverage` — покрытие с порогами 85/85/75
- `npm run test:db` — DB-тест на отдельной учебной базе
- `npm run db:prepare` — применить `sql/schema.sql` и `sql/seed.sql`
- `npm run quality` — format + lint + markers + coverage
- `npm run release:files` — проверка релизных документов
- `npm run release:check` — quality + db:prepare + test:db + release:files
- `npm run smoke` — дым-проверка запущенного API

## Релиз

- Коммит: см. `git log -1 --oneline`
- Тег: `v1.0.0`
- CI: GitHub Actions, workflow `quality` (PostgreSQL service + сборка образа)

## Ограничения

- Развёртывание в облаке, TLS, Kubernetes и балансировщик не входят в обязательный объём.
- Контейнерный запуск на одной машине — достаточная модель релиза для работы.
