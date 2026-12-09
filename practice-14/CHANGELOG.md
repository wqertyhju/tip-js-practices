# Changelog

## [1.0.0] - 2026-12-09

### Добавлено

- Health-эндпоинты `/api/health/live` и `/api/health/ready` с версией релиза.
- JSON-логи с `X-Request-Id`, редактированием `password`, `authorization`, `cookie`, `connectionString`.
- Вариант 5: медленные запросы логируются на уровне `warn` при `SLOW_REQUEST_MS`.
- Корректное завершение по SIGINT/SIGTERM с таймаутом.
- Dockerfile (двухэтапный, non-root) и compose.yaml (API + PostgreSQL, named volume).
- GitHub Actions workflow `quality` с PostgreSQL service и сборкой образа.
- `tools/check-release-files.mjs`, `tools/prepare-database.mjs`, `tools/smoke.mjs`.
- Документы `docs/OPERATIONS.md`, `docs/DEMO.md`.

### Изменено

- Конфигурация расширена: `host`, `environment`, `logLevel`, `releaseVersion`, `slowRequestMs`.
- `readConfig` отказывает при `NODE_ENV=production` и `ENABLE_DEBUG_RESET=true`.

### Удалено

- Захардкоженные креды из `src/db.js`, переход на `DATABASE_URL`.
