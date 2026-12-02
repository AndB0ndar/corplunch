# Профиль CorpLunch

## Продукт

CorpLunch - система заказа еды в офисе. Заказчик - комиссия курса.
Пользователи: сотрудники (employee), закупки (procurement), админы (admin).
Сотрудник составляет план на дату доставки. После закрытия приёма
система фиксирует цены, собирает сводку и отдаёт закупкам CSV и XLSX.
Размещение заказа на mealty.ru остаётся ручной операцией.

Стек:

| Слой      | Технологии |
|-----------|------------|
| backend   | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2 async, asyncpg, Alembic, APScheduler, PyJWT, bcrypt, httpx, BeautifulSoup, lxml, openpyxl |
| frontend  | React, TypeScript strict, Vite, TanStack Query, react-router, Playwright |
| база      | PostgreSQL |
| запуск    | Docker Compose (db, api, web) |

## Иерархия места

Компания (заказчик): комиссия курса.

Отделы:
- Backend (ТМ Бондарь)
- Frontend (ТМ Шишков)
- QA (ТМ Шишков)
- Тех-писатели (ТМ Пягай)

Команды:
- backend = {Бондарь, Пягай} владеет компонентом backend
- web = {Шишков} владеет компонентом web

Совмещение: Шишков ведёт Frontend и QA; Пягай ведёт Тех-писатели и
работает в команде backend.

Разработчики:
- Бондарь - ядро, ревью, ПМ и ТМ Backend
- Пягай - вход, админка, документация, CLI, pytest, ТМ Тех-писатели
- Шишков - экраны, чек-листы, HTML-фикстура, ТМ Frontend и QA

## Роли и ответственность

| Роль          | Человек | Зона          | Что отвечает |
|---------------|---------|---------------|--------------|
| ПМ            | Бондарь | границы, приоритеты | MVP, состав защиты, назначения на инфраструктуру |
| ТМ Backend    | Бондарь | backend       | эскиз backend, поставщик связей |
| ТМ Frontend   | Шишков  | web           | эскиз web |
| ТМ QA         | Шишков  | качество      | сверка связей, регресс |
| ТМ Тех-писатели | Пягай | документация  | ведение набора |

## Процесс и DoD

Метод: итеративно-инкрементальная модель, облегчённый Scrum, код сразу
в main. PR не обязателен.

Ломающее HTTP-изменение обновляет `docs/04-spec/specs/api.md` и
`docs/04-spec/specs/openapi.json` в том же изменении, что и код.
Изменение синтаксиса поднимает версию спецификации интерфейса.
Миграция схемы едет в том же изменении.

DoD (список проверок):
- миграция, если менялась схема
- pytest, чек-лист QA или явный ручной шаг
- OpenAPI и документы совпадают с кодом
- `docker compose up` с нуля работает

## Карта документов

| Файл | Что это |
|------|---------|
| docs/00-profile.md | профиль набора |
| docs/02-general-sketch.md | общий эскиз |
| docs/03-sketch-components/ek-backend.md | эскиз backend |
| docs/03-sketch-components/ek-web.md | эскиз web |
| docs/04-spec/spec.md | спецификация |
| docs/04-spec/specs/api.md | HTTP-контракт |
| docs/04-spec/specs/jwt.md | токен |
| docs/04-spec/specs/db-schema.md | схема БД |
| docs/04-spec/specs/mealty-catalog.md | каталог Mealty |
| docs/04-spec/specs/export-file.md | выгрузка |
| docs/04-spec/specs/openapi.json | машинный HTTP-контракт |
| docs/05-managment/registry-changes.md | журнал изменений |
| docs/05-managment/responsibility-matrix.md | матрица ответственности |

Соседние файлы вне набора: `README.md`, `AGENTS.md`, `tests/README.md`,
`tests/checklists.md`.
