# AGENTS.md - CorpLunch

**Опирайся на файлы репозитория, а не на память о проекте.** Этот файл -
постоянная шпаргалка: стек, конвенции, инварианты. Для большинства правок
читать все документы не нужно.

Когда нужна проектная деталь (форма запроса, формула дедлайна, селектор,
текст интерфейса), открывай **только** нужный файл из индекса ниже. Примеры:
работа с парсером -> `docs/03-spec/specs/mealty-catalog.md`; изменение HTTP ->
`docs/03-spec/specs/api.md`. Если факт записан здесь, длинный документ не
открывай, пока не меняешь сам контракт. Код и документы важнее памяти. Факта
нет в репозитории - скажи об этом вместо догадки.

Учебный проект: заказ офисного питания. Код и репозиторий - `corplunch`.
Сотрудник собирает личный план на дату поставки из каталога Mealty. В день
поставки система собирает сводный заказ по живым ценам сайта. Размещение
заказа на Mealty остаётся ручной операцией.

Код реализован. Базовая линия набора документов - коммит `8ab34bc` от
2026-12-01. Набор описывает код на этой линии.

## Индекс документов

| Тема | Файл |
|------|------|
| Продукт, роли, разрез, процесс | `docs/00-profile.md` |
| Цель, границы, требования, работы | `docs/01-general-sketch.md` |
| Эскиз компонента backend | `docs/02-sketch-components/ek-backend.md` |
| Эскиз компонента web | `docs/02-sketch-components/ek-web.md` |
| Связи и словарь типов | `docs/03-spec/spec.md` |
| HTTP-контракт | `docs/03-spec/specs/api.md` |
| Токен и заголовок авторизации | `docs/03-spec/specs/jwt.md` |
| Таблицы, статусы, правило цены | `docs/03-spec/specs/db-schema.md` |
| Витрина Mealty | `docs/03-spec/specs/mealty-catalog.md` |
| Выгрузка CSV и XLSX | `docs/03-spec/specs/export-file.md` |
| Машинный HTTP-контракт | `docs/03-spec/specs/openapi.json` |
| Матрица ответственности | `docs/05-managment/responsibility-matrix.md` |
| Запуск и демо-учётки | `README.md` |
| Проверки и стенд защиты | `tests/README.md` |
| Чек-листы приёмки | `tests/checklists.md` |
| Презентация для защиты | `docs/present/corplunch-defense.html` |

## Стек

| Слой | Выбор |
|------|--------|
| Backend | Python 3.12, FastAPI, Pydantic v2 |
| ORM и миграции | SQLAlchemy 2 **async** + asyncpg, Alembic |
| Фоновые задачи | APScheduler |
| Auth | JWT Bearer, пароли bcrypt |
| Тесты | pytest, без обращений к mealty.ru |
| Frontend | React, TypeScript (strict), Vite, TanStack Query |
| Стили | плоский CSS в `index.css` и `ui.css` |
| Пакеты | pip + venv (backend), npm (frontend) |
| Линт и формат | Ruff (Python), ESLint + Prettier (TS/TSX) |
| База | PostgreSQL |
| Локальный запуск | Docker Compose: `db`, `api`, `web` |

## Раскладка

```
./
  backend/app/{auth,users,catalog,providers,planning,orders,stats,jobs}
  backend/tests/fixtures/mealty_catalog.html
  frontend/src/
  tests/
  docs/
  docker-compose.yml
```

Один процесс FastAPI, одна база Postgres, у пакетов жёсткие границы.

## Команды

```bash
docker compose up --build
docker compose exec api python -m app.cli seed-users
docker compose exec api python -m app.cli sync-from-fixture
```

Тесты в образ `api` не входят. Прогон серверных тестов:

```bash
docker compose cp backend/tests/. api:/app/tests
docker compose exec -T api pip install -r requirements-dev.txt
docker compose exec -T api python -m pytest -q
```

- Web: `http://localhost:5173`
- API и OpenAPI: `http://localhost:8000/docs`
- Фронтенд проксирует `/api` на backend.
- Переменные окружения: `DATABASE_URL`, `JWT_SECRET`,
  `JWT_EXPIRE_MINUTES` (480), `MEALTY_CITY`, `CUTOFF_TIME`.
- Секреты в git не попадают: `.env` и `.env.local` под исключением.

Демо-учётки: `employee@kis.local` / `employee`, `employee2@kis.local` /
`employee2`, `procurement@kis.local` / `procurement`, `admin@kis.local` /
`admin`.

## Конвенции кода

### Python

- Python 3.12. Зависимости в `requirements.txt` и `requirements-dev.txt`,
  локально venv + pip. Образ Docker ставит те же файлы.
- Формат и линт: Ruff. Второй форматтер не добавлять.
- Модели Pydantic v2. Имена полей совпадают с
  `docs/03-spec/specs/api.md`: `*_kopecks`, JSON в `snake_case`.
- SQLAlchemy 2 в async-стиле, драйвер `asyncpg`. Блокирующий ввод-вывод
  БД в обработчиках запрещён.
- Один пакет - одна забота: `auth`, `users`, `catalog`, `providers`,
  `planning`, `orders`, `stats`, `jobs`. Перекрёстные импорты идут через
  публичные API пакетов.
- `providers` возвращает `NormalizedDish` и не знает о заказах. `catalog`
  пишет блюда. `planning` не ходит в Mealty.
- Миграция Alembic живёт в том же изменении, что и схема. Ручной SQL на
  общей базе запрещён.
- Типы на публичных функциях. Явный `str | None` вместо неявного `Any`.

### TypeScript и React

- TypeScript в режиме `strict`. Тип `any` не используется.
- Функциональные компоненты. Повторяемая логика уходит в хуки.
- Клиент API написан руками в `frontend/src/api.ts`. Пути из OpenAPI не
  дублируются вручную: сверяй `frontend/src/api.ts` с
  `docs/03-spec/specs/api.md`.
- TanStack Query для состояния сервера. JWT в памяти или в `localStorage`,
  отправляется заголовком `Authorization: Bearer ...`. Cookie не
  используются.
- Стили лежат в плоских файлах `frontend/src/index.css` и
  `frontend/src/ui.css`. Модулей CSS в проекте нет.
- npm-локфик `package-lock.json` - источник истины для установки.
- ESLint и Prettier. Второй форматтер не добавлять.

### Общее

- Деньги: целые копейки в API и базе. Экран делит сумму на 100. Float для
  денег запрещён.
- Даты в URL: `YYYY-MM-DD`, дата поставки. Часовой пояс офиса:
  `Europe/Moscow`.
- Язык интерфейса русский. Тексты экранов описаны в
  `docs/02-sketch-components/ek-web.md`.
- Тела ошибок в форме FastAPI: `{"detail": "..."}`.

## Инварианты домена

Нарушение любого пункта требует изменения документов в том же изменении.

1. **План и заказ.** Пока план в статусе `draft`, сотрудник видит
   `dishes.price_kopecks`, скопированные в `planned_price_kopecks`. После
   закрытия приёма: снимок Mealty, затем `actual_price_kopecks` или
   `unavailable`. Итоги закупок учитывают только позиции с
   `unavailable = false`.
2. **Дедлайн.** Для даты поставки `D` правки разрешены, пока
   `now < (D - 1 день) + cutoff_time` в `Europe/Moscow`. Дефолт: 16:00
   предыдущего дня. `PUT /api/plans/{delivery_date}` после дедлайна даёт
   403. Ручной `POST /api/orders/{delivery_date}/cutoff` выполняет тот же
   алгоритм, что и фоновая задача.
3. **Статусы плана:** `draft` -> `priced` -> `included_in_order`.
   Состояния `locked` у плана нет: закрытие приёма и снятие цен идут
   одним шагом. **Статусы заказа дня:** строка заказа появляется на
   закрытии приёма со статусом `locked`, дальше `locked` -> `exported`
   -> `placed`. Пока день не закрыт, строки заказа нет, а API отдаёт
   виртуальный статус `collecting`. Операция `place` идемпотентна.
   Операция `cutoff` идемпотентна, если день уже `locked`, `exported`
   или `placed`.
4. **Роли.** `employee` - только свой план. `procurement` и `admin` -
   сводка дня, закрытие, выгрузка, статистика. Экран меню открыт
   сотруднику, API каталога доступен любой учётке. Админ управляет
   людьми, отделами и настройками, чужие планы не правит.
5. **Auth.** Только Bearer JWT. Пароли хранятся bcrypt-хешем.
6. **Идентичность блюда.** Уникальность по `(source, external_id)`, в
   источнике `mealty` и `875`.

## Mealty и тесты

- Парсится публичная HTML-витрина. Корзина, `/ajax.php`, `/cabinet`,
  `/purchase` и вход в Mealty запрещены.
- CSS-селекторы живут только в `backend/app/providers/mealty.py`.
- CI не ходит на mealty.ru. Тесты парсера берут
  `backend/tests/fixtures/mealty_catalog.html`.
- При 5xx или пустом каталоге всё меню не помечается `unavailable`: сбой
  сети отличается от снятия позиции.
- Снимок каталога: 1-2 раза в сутки плюс ручное обновление закупками. При
  превышении дневной квоты - 429. Таймаут и один повтор.
- Сбой сети или разбора Mealty даёт 502, а не массовое снятие позиций.

## Конвенции письма

Нормативный источник конвенций - этот файл. Набор документов ссылается
сюда и не пересказывает правила.

- Алфавит: печатный ASCII и кириллица. Тире - ASCII `-`. Кавычки - ASCII
  `"`. Типографские знаки, ёлочки и NBSP запрещены.
- Длина строки до 80 символов. Таблицы и блоки кода не ломаются.
- Язык: сухой русский без канцелярита. Канцелярские глаголы, указательные
  местоимения и обороты со значением "внутри границ" запрещены.
  Оборот с противопоставлением через запятую запрещён.
- Одно предложение - одна мысль. Инструкции пишутся в императиве.
- Перенос строки: после знака препинания, союза или предлога либо по
  смыслу. Слово, идентификатор, путь и ссылку не рвут.
- Деньги - целые копейки с суффиксом `_kopecks`. Даты - `YYYY-MM-DD`.
  Часовой пояс офиса - `Europe/Moscow`. Float для денег запрещён.
- Термины кода не переводятся: идентификаторы, статусы, имена таблиц и
  полей цитируются как в коде. Интерфейс остаётся русским.
- Неизвестный факт помечается `TODO`. Выдумки запрещены.

## Git и качество

- Основная ветка `main`. Коммит и push делай по запросу владельца.
- Definition of Done: миграция при изменении схемы; pytest, чек-лист
  приёмки или явный ручной шаг; `docs/03-spec/specs/api.md` и
  `docs/03-spec/specs/openapi.json` совпадают с кодом; `docker compose up`
  поднимается с нуля.
- Ломающее изменение HTTP обновляет `docs/03-spec/specs/api.md` и
  `docs/03-spec/specs/openapi.json` в том же изменении.
- Изменение селекторов Mealty сопровождается регрессом на HTML-фикстуре.
- Документы не расходятся с кодом. Расхождение устраняют в том же
  изменении.

## Вне MVP

Автозаказ и корзина Mealty, оплата, второй поставщик еды (интерфейс
`FoodProvider` остаётся), мобильное приложение, SSO, согласование плана
руководителем, экран правки чужого плана, Kubernetes, микросервисы.
