# Тесты

Здесь собраны проверки этапов 0–4, их владельцы и команды запуска.
Пункты задач — в [sprints.md](sprints.md).
Ручные чек-листы и прогоны — в [qa.md](qa.md).
Кейсы парсера Mealty — в [mealty.md](mealty.md).
DoD — в [process.md](process.md).

Проверка входит в тот же этап, что и поведение. Отдельной фазы «написать тесты» нет. CI не ходит на mealty.ru.

## Где

| Слой | Место | Кто |
|------|-------|-----|
| pytest | `backend/tests/` | автор модуля: Бондарь — ядро (`providers`, `catalog`, `planning`, `orders`, `stats`, jobs); Пягай — auth, admin, хелперы 422/429, контракт ролей и cutoff, рендер CSV/XLSX |
| HTML-фикстура | `backend/tests/fixtures/mealty_catalog.html` | Шишков — снимок каталога, Бондарь — регресс селекторов |
| Vitest | `frontend/src/**/*.test.ts`, `frontend/src/**/*.test.tsx` | Шишков |
| Playwright | `frontend/e2e/`, `frontend/e2e-live/` | Шишков |
| Ручной регресс | [qa.md](qa.md), прогоны в `docs/artefacts/tests/` | Шишков |

Общий каркас pytest использует отдельную PostgreSQL-базу `corplunch_test`. Для запросов без токена есть фикстура `client`. Для авторизованных запросов доступны `employee_headers`, `procurement_headers` и `admin_headers`. Если нужен ещё и ID пользователя, используйте соответствующую фикстуру `employee_auth`, `procurement_auth` или `admin_auth`. [Определения фикстур](../backend/tests/conftest.py)

## Покрытие по этапам

| Этап | Что проверяется |
|------|--------------------------------|
| 0 | health, OpenAPI, миграции Alembic, вход и права доступа, отделы и пользователи. Live-чек-лист проверяет четыре учётные записи трёх ролей. |
| 1 | Парсер на HTML-фикстуре, обновление каталога и истории цен, фоновая синхронизация, квота (429), сохранение настроек администратора. |
| 2 | Сохранение плана, ручной и фоновый cutoff, права, фиксация цены и снятие блюд. Live-сценарий проверяет блокировку интерфейса и HTTP 403 после дедлайна. [Тест фонового cutoff](../backend/tests/test_cutoff_job.py) |
| 3 | Сводка, повторный `place`, переход `locked → exported`, CSV/XLSX на фикстуре и на данных API. [HTTP-тесты сводки](../backend/tests/test_orders_summary_http.py) · [Экспорт из DTO](../backend/tests/test_export_live_dto.py) |
| 4 | Периоды, отделы, права, план/факт и исключение снятых блюд в статистике. В браузере проверяются дневной график и полный сценарий защиты с админкой. [Тесты статистики](../backend/tests/test_stats_summary.py) · [Сквозной регресс](../frontend/e2e-live/defense.spec.ts) |

## Команды

Для серверного pytest поднимите тестовый PostgreSQL и API с `tests/.env.test`, скопируйте тесты в контейнер и установите зависимости из `requirements-dev.txt`. [Команды серверной проверки](../tests/README.md#серверные-проверки)

В каталоге `frontend` выполните `npm ci`, затем `npm test` для Vitest. Для браузерного регресса установите Chromium командой `npx playwright install chromium` и выполните `npm run test:e2e`. Сценарии из `e2e-live` запускаются отдельно с конфигурацией конкретной проверки. [Запуск с настоящим API](../tests/README.md)

GitHub Actions запускает pytest с PostgreSQL 16, а для frontend — ESLint, Prettier, Vitest, сборку и Playwright из `frontend/e2e`. [Конфигурация CI](../.github/workflows/ci.yml)

## Инварианты

- Деньги в проверках — целые копейки.
- Селекторы Mealty меняются только вместе с регрессом на HTML-фикстуре.
- При сбое поставщика или пустом результате парсинга ручная синхронизация возвращает 502 и сохраняет последний успешный каталог.
- CI использует локальные HTML-фикстуры. Для сквозного показа без сети стенд защиты читает второй локальный снимок каталога при cutoff. [Запуск стенда защиты](../tests/README.md#стенд-защиты)
