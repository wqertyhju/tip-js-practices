# Практическая работа № 13. Автоматизированное тестирование и проверка качества

## Автор и вариант

- Имя: Петренко Владимир
- Группа: ЭФБО-17-25
- Вариант: 5 (утечка клиента при ошибке ROLLBACK)
- Номер в журнале: 19 → ((19 − 1) % 8) + 1 = 3 (тема ПР13 — вариант 5 по таблице раздела 14)

## Окружение

- ОС: Windows
- Node.js: v24.21.0
- npm: 11.19.0
- PostgreSQL: 18.6
- ESLint: 9.39.5
- Prettier: 3.3.3
- Git: 2.56.0.windows.2

## Запуск

Из корня `practice-13`:

    npm install
    npm test
    npm run test:coverage
    npm run test:db
    npm run quality

## Карта рисков

| №   | Риск                                                                 | Уровень     | Тест                      | Ожидаемый результат                            |
| --- | -------------------------------------------------------------------- | ----------- | ------------------------- | ---------------------------------------------- |
| 1   | Невалидный `DATABASE_URL` или `API_PORT`                             | unit        | `config.test.js`          | `readConfig` бросает ошибку с понятным текстом |
| 2   | Неверный `parsePositiveId` пропускает 0, отрицательные, ведущие нули | unit        | `validation.test.js`      | `null` для некорректных id                     |
| 3   | Неизвестный параметр или дубликат в query                            | unit        | `validation.test.js`      | `ApiError 400 INVALID_QUERY`                   |
| 4   | Тело запроса не объект, неизвестные поля, пустой PATCH               | unit        | `task-validation.test.js` | `ApiError 400 VALIDATION_ERROR` с `details`    |
| 5   | `TRUNCATE`/`ROLLBACK` не освобождает клиент (вариант 5)              | unit        | `store.test.js`           | `release()` ровно один раз в `finally`         |
| 6   | Битый JSON или неверный Content-Type                                 | integration | `api.test.js`             | 400/415, без утечки деталей                    |
| 7   | SQLSTATE 23503/08006 утекают клиенту                                 | integration | `api.test.js`             | 409/503 без `error.message` и кода SQLSTATE    |
| 8   | Гонка удаления: PATCH после DELETE                                   | integration | `api.test.js`             | 404 `TASK_NOT_FOUND`                           |
| 9   | `category_id AS "categoryId"` не приходит в camelCase                | db          | `db.test.js`              | поле `categoryId` в ответе                     |
| 10  | Сброс seed после DB-теста не восстанавливает данные                  | db          | `db.test.js`              | `finally` применяет `seed.sql`                 |

## Исходное состояние

    npm test → 31 тест, 9 pass, 20 todo, 0 fail

`check:markers` находил 20 TODO, покрытие было ниже порогов.

## Финальное состояние

    npm test → 31 тест, 31 pass, 0 fail, 0 todo

`npm run quality` — все четыре этапа зелёные: `format:check`, `lint`, `check:markers`, `test:coverage`.

## Покрытие

| Метрика   | Значение | Порог |
| --------- | -------- | ----- |
| lines     | 90.53%   | 85%   |
| branches  | 91.95%   | 75%   |
| functions | 90.91%   | 85%   |

Исключены из покрытия: `src/server.js`, `src/db.js` (процессный запуск и создание пула, документировано).

## Контрольная мутация (вариант 5)

- Изменённая строка: в `src/store.js` в `withTransaction` блок `finally { client.release(); }` заменён на `finally { /* мутация варианта 5: release() убран */ }`.
- Целевой тест: `tests/unit/store.test.js` → «вариант 5: утечка клиента при ошибке ROLLBACK — release вызывается ровно один раз».
- Фактический сбой: `release() должен быть вызван ровно один раз` (`0 !== 1`), всего 3 fail.
- После восстановления: 5 pass, 0 fail.
- Мутация не коммитится.

## DB-тест

Отдельная учебная база `tip_tasks_test` (не `tip_tasks` из ПР12). Схема и seed применены под `tip_app`. `npm run test:db` — 3 pass: ping, CRUD с восстановлением seed в `finally`, camelCase `categoryId`. Пул закрывается в `after`.

## Найденный дефект

До ПР13 `errorHandler` не распознавал ошибки `express.json()` (`entity.parse.failed`) и ошибки PostgreSQL (`23503`, `08xxx`), поэтому битый JSON давал 500, а SQLSTATE утекал в тело. Исправлено: добавлены ветки 400 `INVALID_JSON`, 413, 415, 409 `CONSTRAINT_VIOLATION`, 503 `DATABASE_UNAVAILABLE`.

## Вывод

Освоены уровни тестирования: unit (чистые функции и store с поддельным pool), integration HTTP (настоящий Express + fake store на порту 0), database (реальный PostgreSQL). Настроены ESLint, Prettier и запрет `only/skip/todo`. Покрытие превышает пороги за счёт осмысленных утверждений, а не пустых вызовов. Контрольная мутация варианта 5 подтвердила, что тест ловит утечку клиента при ошибке `ROLLBACK`.
