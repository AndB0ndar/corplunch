# CorpLunch

Веб-приложение для планирования офисных заказов на готовую еду.
Сотрудник собирает личный план на дату поставки.
Приём закрывается по формуле дедлайна.
Цены пересчитываются по снятому каталогу Mealty.
Сводный заказ закупки переносят на Mealty вручную.

## Стек

| Слой      | Технология                                      |
|-----------|-------------------------------------------------|
| Backend   | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2 |
|           | async, asyncpg, Alembic, APScheduler, PyJWT,    |
|           | bcrypt                                          |
| Frontend  | React, TypeScript strict, Vite, TanStack Query  |
| База      | PostgreSQL                                      |
| Запуск    | Docker Compose                                  |
| Тесты     | pytest, Playwright                              |

## Запуск

Сервисы: db, api, web.

Команды:

```bash
docker compose up --build
docker compose exec api python -m app.cli seed-users
docker compose exec api python -m app.cli sync-from-fixture
```

API и OpenAPI на порту 8000.
Веб на порту 5173.
Прокси /api на backend.

sync-from-fixture не ходит на mealty.ru.

## Учебные учётки

| Email                    | Пароль       | Роль      |
|--------------------------|--------------|-----------|
| employee@kis.local       | employee     | сотрудник |
| employee2@kis.local      | employee2    | сотрудник |
| procurement@kis.local    | procurement  | закупки   |
| admin@kis.local          | admin        | админ     |

Учётки создаёт команда seed-users.

## Документация

- [docs/00-profile.md](docs/00-profile.md) - профиль продукта, роли, процесс и DoD.
- [docs/01-general-sketch.md](docs/01-general-sketch.md) - общий эскиз.
- [docs/02-sketch-components/ek-backend.md](docs/02-sketch-components/ek-backend.md) и
  [docs/02-sketch-components/ek-web.md](docs/02-sketch-components/ek-web.md) - эскизы компонентов.
- [docs/03-spec/spec.md и docs/03-spec/specs/](docs/03-spec/spec.md и docs/03-spec/specs/) версионированные спецификации интерфейсов, api.md, openapi.json.
- [docs/05-managment/registry-changes.md](docs/05-managment/registry-changes.md) и
  [docs/05-managment/responsibility-matrix.md](docs/05-managment/responsibility-matrix.md) - журнал и матрица.

## Перенос заказа на Mealty

Закупки выгружают CSV или XLSX из сводки дня.
Открывают файл.
Переносят позиции в корзину Mealty вручную.
Сверяют количество строк и итоги с экраном сводки.
Отмечают "Заказ размещён" в приложении.

Автозаказ, корзина Mealty, оплата и биллинг в объём не входят.

## Стенд и проверки

Стенд и команды в tests/README.md.
Чек-листы приёмки в tests/checklists.md.

Команды запуска тестов:

- серверные тесты: python -m pytest (в каталоге backend)
- фронтенд-юниты: npm test (в каталоге frontend)
- e2e: npm run test:e2e (в каталоге frontend)

## Ограничения

- Заказ на Mealty размещается вручную.
- Автоплатежей нет.
- Внешний сайт Mealty используется только как публичная витрина.
- Запросы к нему идут из фоновой задачи и ручного обновления.
