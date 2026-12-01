# CorpLunch

Учебный проект: корпоративные обеды в офисе. Сотрудники заранее планируют блюда из каталога [Mealty](https://www.mealty.ru), в день поставки система собирает сводный заказ **по актуальным ценам сайта**. Оформление на Mealty остаётся ручным — закупки выгружают список и размещают заказ сами.

Репозиторий и код: `corplunch`.

## Зачем это нужно

В офисе каждый выбирает блюда наперёд, но цена и наличие на Mealty меняются. Система разделяет две вещи:

- **план** — что сотрудник хочет на конкретную дату (ориентировочная цена);
- **заказ дня** — что реально закупаем, уже с текущей ценой и без снятых с меню позиций.

Отдел закупок видит сводку, экспорт и статистику по людям, отделам и отклонению «план vs факт».

## Стек

| Слой | Технология |
|------|------------|
| Backend | Python, FastAPI, SQLAlchemy 2, Alembic |
| Frontend | React, TypeScript, Vite, TanStack Query |
| БД | PostgreSQL |
| Задачи по расписанию | APScheduler |
| Локальный запуск | Docker Compose |

## Документация

| Документ | О чём |
|----------|--------|
| [docs/vision.md](docs/vision.md) | Цели, MVP, что не делаем |
| [docs/architecture.md](docs/architecture.md) | Модульный монолит, пакеты, потоки данных |
| [docs/data-model.md](docs/data-model.md) | Таблицы, статусы, правило цены |
| [docs/api.md](docs/api.md) | Контракт HTTP API |
| [docs/roles.md](docs/roles.md) | Роли и пользовательские сценарии |
| [docs/mealty.md](docs/mealty.md) | Парсер каталога Mealty |
| [docs/team.md](docs/team.md) | Тимлид, писатель, QA; кто что пишет |
| [docs/sprints.md](docs/sprints.md) | Этапы 0–4, сроки ~9 недель |
| [docs/tests.md](docs/tests.md) | Покрытие pytest, Vitest и Playwright и команды запуска |
| [docs/process.md](docs/process.md) | Жизненный цикл ПО, Scrum-lite, коммиты в `main` |
| [docs/ui.md](docs/ui.md) | Черновик экранов и тон интерфейса |
| [docs/demo.md](docs/demo.md) | Сценарий защиты / демо |

В репозитории — backend с авторизацией, admin API, каталогом Mealty, планами, сводкой заказов, экспортом CSV/XLSX и статистикой, плюс frontend всех MVP-экранов (есть и деморежим без сервера). Запуск интерфейса отдельно: [docs/frontend.md](docs/frontend.md); чек-листы и регресс: [docs/qa.md](docs/qa.md).

## Роли в системе

- **employee** — каталог, план на даты вперёд, свои позиции и предупреждения (сняли блюдо / изменилась цена).
- **procurement** — сводка на дату, закрытие приёма, CSV/XLSX, отметка «заказ размещён», статистика.
- **admin** — пользователи, отделы, cutoff, город Mealty, дневной лимит.

Демо-пользователи (`seed-users`):

| Email | Пароль | Роль |
|-------|--------|------|
| `employee@kis.local` | `employee` | сотрудник |
| `employee2@kis.local` | `employee2` | сотрудник |
| `procurement@kis.local` | `procurement` | закупки |
| `admin@kis.local` | `admin` | администратор |

## Как запустить

При первом запуске из корня репозитория создайте локальный `.env` из шаблона. В PowerShell выполните:

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Для Bash используйте `test -f .env || cp .env.example .env`. В созданном файле задайте своё значение `JWT_SECRET`, затем запустите приложение:

```bash
docker compose up --build
```

- веб: `http://localhost:5173`
- API и OpenAPI: `http://localhost:8000/docs`

Один `docker compose up` поднимает PostgreSQL, backend и frontend. Backend — один FastAPI с внутренними модулями.

После запуска API откройте второй терминал в корне репозитория и наполните БД демо-данными:

```bash
docker compose exec api python -m app.cli seed-users
docker compose exec api python -m app.cli sync-from-fixture
```

- `seed-users` — отделы «Разработка», «Закупки», «Администрация» и четыре демо-учётки, в том числе **два сотрудника** (`employee@kis.local`, `employee2@kis.local`).
- `sync-from-fixture` загружает начальный каталог из `backend/tests/fixtures/mealty_catalog.html` без HTTP к mealty.ru. Для защиты, где и последующий cutoff должен работать на локальном HTML, используйте [стенд защиты](tests/README.md#стенд-защиты).

Цены в API и БД — целые **копейки** (`*_kopecks`); UI делит на 100 и показывает ₽. Авторизация — только `Authorization: Bearer <jwt>`, без cookie.

Контракт API не меняем без согласования с тимлидом.

## Команда

Классические роли совмещаются с разработкой (подробно — [docs/team.md](docs/team.md)):

- **Бондарь (AndB0ndar)** — тимлид, ведущий разработчик, DevOps (ядро backend, Compose, ревью).
- **Пягай (Pyaguy4ik)** — технический писатель и простой backend (docs, auth/admin, seed, CLI фикстуры, хелперы лимита/429, pytest по контракту, CSV по шаблону).
- **Шишков (Alex171228)** — frontend и QA (все экраны включая админку, чек-листы, регресс, фикстура HTML).

Сроки и пересечение этапов: [docs/sprints.md](docs/sprints.md). Жизненный цикл и метод разработки: [docs/process.md](docs/process.md).

## Правило цены

В плане сотрудник видит **последнюю известную** цену из снимка каталога (`price_kopecks`). В день заказа (после cutoff) система синхронизирует Mealty, пишет `actual_price_kopecks` и помечает исчезнувшие блюда как `unavailable`. В сводку закупок входят только доступные позиции.

Cutoff по умолчанию: **16:00 предыдущего дня** (настраивается).

## Как перенести заказ на Mealty

CorpLunch **не** оформляет корзину на mealty.ru и не логинится под аккаунтом офиса. Закупки переносят сводку руками:

1. После cutoff откройте сводку дня (роль закупки) и скачайте **CSV** или **XLSX** (`GET /api/orders/{date}/export.csv` / `export.xlsx`).
2. Колонки файла: `external_id`, `name`, `qty`, `unit_price_kopecks`, `line_total_kopecks`. В Excel удобнее XLSX (лист «Блюда» + «По сотрудникам»); CSV открывается с UTF-8 BOM.
3. На [mealty.ru](https://www.mealty.ru) найдите каждое блюдо по `external_id` / названию и выставьте количество `qty` в своей корзине / кабинете офиса.
4. Оформите и оплатите заказ **на сайте Mealty** своими обычными средствами.
5. Вернитесь в CorpLunch и нажмите «Заказ размещён» (`POST /api/orders/{date}/place`), чтобы день зафиксировался как `placed`.

Автоматизации корзины, обхода login/ajax и ботов нет и не планируется — см. [docs/mealty.md](docs/mealty.md) и сценарий защиты в [docs/demo.md](docs/demo.md).
