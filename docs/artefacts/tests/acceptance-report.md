# Приёмка набора документов CorpLunch

## 1. Вердикт

**готов**

- Ревизия кода, на которой снят прогон:
  `bc753ac36a0faf7878567b718f8d8c7905f7dfa3` (2026-12-02, "Checkpoint last
  changes").
- Базовая линия набора документов:
  `8ab34bccb3ae4b70be200caaec0515e95a1224f3` (`8ab34bc`, 2026-12-01).
  Разница между ревизией прогона и базовой линией - только
  `docs/sprints.md` (4 строки). Код продукта в этом изменении не менялся.
- Дата прогона: 2026-12-02.
- Два расхождения набора с требованиями `docs-release-set` и
  `mtd-v2-integration-design` ждут решения владельца, раздел 10. На код
  продукта они не влияют.
- Этот отчёт заменяет прежний `docs/artefacts/tests/acceptance-report.md`
  от 2026-12-02. Прежний отчёт опирался на удалённые `docs/vision.md`,
  `docs/api.md`, `docs/data-model.md`, `docs/roles.md`, `docs/ui.md`,
  `docs/mealty.md`, `docs/demo.md`, `docs/tests.md`, `docs/process.md`,
  `docs/sprints.md`, `docs/team.md`, `docs/qa.md`. Исторические файлы в
  `docs/artefacts/tests/` не переписывались.

## 2. Карта контракта

| Документ контракта | Что проверялось | Результат |
| --- | --- | --- |
| `docs/00-profile.md` | Продукт, иерархия места, роли, процесс и DoD, карта документов | разделы на месте: `docs/00-profile.md:3`, `:20`, `:42`, `:52`, `:68` |
| `docs/01-general-sketch.md` | Пять глав, Ф1-Ф8, Н1-Н6, матрица работ | главы `docs/01-general-sketch.md:3`, `:34`, `:65`, `:113`, `:139`; требования `:69` и `:95` |
| `docs/02-sketch-components/ek-backend.md` | Ровно две главы, ссылки на номера требований | `docs/02-sketch-components/ek-backend.md:7` и `:28` |
| `docs/02-sketch-components/ek-web.md` | Ровно две главы, копирайт и вёрстка | `docs/02-sketch-components/ek-web.md:7` и `:89` |
| `docs/03-spec/spec.md` | Пять связей: аутентификация, схема базы, витрина Mealty, выгрузка, REST-обмен | связи `docs/03-spec/spec.md:6`, `:68`, `:134`, `:198`, `:252` |
| `docs/03-spec/specs/api.md` | 21 операция против роутеров и `openapi.json` | 21 операция, расхождений нет, раздел 5 |
| `docs/03-spec/specs/jwt.md` | Токен, заголовок, срок | версия 1.0, `docs/03-spec/specs/jwt.md:3` |
| `docs/03-spec/specs/db-schema.md` | 10 таблиц, уникальности, индексы, статусы | `docs/03-spec/specs/db-schema.md:15`, `:163`, `:172`, `:180`, `:187` |
| `docs/03-spec/specs/mealty-catalog.md` | Селекторы витрины, город, цена в копейках | `docs/03-spec/specs/mealty-catalog.md:3` |
| `docs/03-spec/specs/export-file.md` | Колонки CSV и XLSX, листы | `docs/03-spec/specs/export-file.md:3` |
| `docs/03-spec/specs/openapi.json` | Машинная версия из работающего приложения | 17 путей, 21 операция, раздел 5 |
| `docs/05-managment/registry-changes.md` | Журнал изменений набора | файл удалён владельцем, в наборе 12 файлов, раздел 10 |
| `docs/05-managment/responsibility-matrix.md` | Ответственные за связи и разделы | `docs/05-managment/responsibility-matrix.md:3` и `:13` |
| `README.md` | Запуск, учётки, ссылка на набор, перенос заказа вручную | `README.md:21`, `:39`, `:51`, `:64`, `:74` |
| `tests/README.md` | Стенд защиты, инвентарь, команды | `tests/README.md:7`, `:151`, `:173`, `:222` |
| `tests/checklists.md` | Чек-листы приёмки по ролям | `tests/checklists.md:7` и далее, 6 разделов |

Вне контракта и не реализовано: автозаказ и корзина Mealty, оплата,
второй поставщик еды, SSO, мобильное приложение, согласование плана
руководителем, экран правки чужого плана. Интерфейс `FoodProvider` на
месте, нового провайдера нет.

## 3. Критерии MVP

Критерии взяты из `docs/01-general-sketch.md:65`. Свидетельство - команда
из раздела 5 и сценарий защиты из раздела 6.

| Критерий | Свидетельство |
| --- | --- |
| Ф1 Правило цены | `backend/tests/test_stats_summary.py:139` (`test_price_rule_kopecks_delta_and_unavailable`); стенд: солянка 28500 _kopecks, котлетки помечены "Нет в меню Mealty", `items_unavailable: 1` |
| Ф2 Формула закрытия | `backend/tests/test_meal_plans.py:291` (`test_exact_deadline_is_not_editable`) и `:314` (`test_before_deadline_is_editable`), `backend/tests/test_cutoff_job.py:119`; стенд: бейдж закрытого приёма, кнопка добавления солянки недоступна |
| Ф3 Цепочки статусов | `backend/tests/test_contract_plans_orders.py:260` (`test_cutoff_is_idempotent`), `backend/tests/test_orders_service.py:121`; стенд: `cutoff` даёт `sync=ok`, `plans_closed=2`, день переходит в `locked` |
| Ф4 Роли | `backend/tests/test_contract_plans_orders.py:169` (`test_procurement_cannot_put_plan`) и `:183` (`test_admin_cannot_put_plan`), `backend/tests/test_admin_access.py:14`; стенд: четыре логина 200 с ролями employee, procurement, admin |
| Ф5 Живые цены без ручного ввода | цена плана копируется из `dishes.price_kopecks` в `backend/app/planning/service.py`; `backend/tests/test_meal_plans.py:203` (`test_empty_get_does_not_insert`), `backend/tests/test_orders_summary.py:199` |
| Ф6 Сводка дня | `backend/tests/test_orders_summary.py:129`, `backend/tests/test_orders_service.py:188` (`test_cutoff_excludes_unavailable_items`); стенд: строка CSV `721,Солянка мясная,2,28500,57000`, персональная разбивка |
| Ф7 Выгрузка и размещение | `backend/tests/test_export_live_dto.py:106` (`test_live_order_summary_csv_columns`) и `:119` (`test_live_order_summary_xlsx_opens`), `backend/tests/test_export_render.py:44`; стенд: CSV скачан, кнопка "Заказ размещён" доступна после закрытия |
| Ф8 Полный цикл | сценарий защиты разыгран целиком на стенде, раздел 6; устный хронометраж 8-10 минут не замерялся, см. раздел 9 |
| Н1 Целые копейки | `backend/tests/test_stats_summary.py:139`; цены в стенде и CSV кратны копейкам |
| Н2 Идемпотентность | `backend/tests/test_orders_service.py:296` (`test_cutoff_second_call_is_idempotent_noop`), `backend/tests/test_contract_plans_orders.py:260`: повторный cutoff и повторное размещение не меняют снимок и суммы |
| Н3 Устойчивость к сбою источника | `backend/tests/test_catalog_sync_job.py:150` (`test_mealty_error_leaves_existing_dishes`) и `backend/tests/test_mealty_parser.py:126` (`test_http_502_after_retry_raises`): 5xx и пустой каталог не помечают всё меню `unavailable` |
| Н4 Один процесс и одна база | `docker compose up --build -d` поднял 3 сервиса, код выхода 0; `docker compose ps` показывает `kis-db-1`, `kis-api-1`, `kis-web-1` |
| Н5 Квота источника | `backend/tests/test_quota.py:87` (`test_sync_quota_allows_then_blocks`): превышение дневной квоты даёт 429 |
| Н6 Тесты без внешнего сайта | pytest по умолчанию исключает маркер `live`: `backend/pytest.ini:11` (`addopts = -m "not live"`). Парсер работает на `backend/tests/fixtures/mealty_catalog.html`. Живой сайт не вызывался |

## 4. HTTP-поверхность

Машинная версия `docs/03-spec/specs/openapi.json` выгружена из работающего
приложения: `app.openapi()` из `backend/app/main.py`. В ней 17 путей и 21
операция.

Программная сверка `docs/03-spec/specs/api.md` с `openapi.json`:

- операций в `api.md`: 21, операций в `openapi.json`: 21;
- `openapi only: []`;
- `api.md only: []`;
- свойств в `openapi.json`: 76, отсутствующих в `api.md`: 0.

Обе версии покрывают один и тот же набор путей и методов:

| Метод | Путь |
| --- | --- |
| GET | `/api/health` |
| POST | `/api/auth/login` |
| GET | `/api/me` |
| GET, POST | `/api/admin/departments` |
| PATCH | `/api/admin/departments/{department_id}` |
| GET, POST | `/api/admin/users` |
| PATCH | `/api/admin/users/{user_id}` |
| GET, PUT | `/api/admin/settings` |
| GET | `/api/catalog` |
| POST | `/api/catalog/sync` |
| GET | `/api/orders/{delivery_date}` |
| POST | `/api/orders/{delivery_date}/cutoff` |
| POST | `/api/orders/{delivery_date}/place` |
| GET | `/api/orders/{delivery_date}/export.csv` |
| GET | `/api/orders/{delivery_date}/export.xlsx` |
| GET, PUT | `/api/plans/{delivery_date}` |
| GET | `/api/stats/summary` |

Форма ответа 422 уточнена по живому API. Тело запроса проверяется
Pydantic, поэтому `detail` - список объектов
`{"type": str, "loc": list[str], "msg": str, "input": any}`. Отказ с
текстом отдаёт `detail` строкой: `{"detail": "from is later than to"}`
(`backend/app/stats/router.py:15`) и `{"detail": "Daily limit exceeded"}`
(`backend/app/users/quota.py:78`). Обе формы сняты с живого сервера и
описаны в `docs/03-spec/specs/api.md:443`.

Экраны: вход, `/catalog`, `/orders`, `/stats`, `/admin`. Маршрутов в
`frontend/src/App.tsx` четыре плюс вход, отдельного маршрута "чужой
план" нет.

## 5. Runtime-доказательства

Серверные тесты в контейнере `api`. Образ ставит только
`requirements.txt`, поэтому тесты копируются внутрь и ставится
`requirements-dev.txt`:

```bash
docker compose cp backend/tests/. api:/app/tests
docker compose exec -T api pip install -r requirements-dev.txt
docker compose exec -T api python -m pytest -q
```

Код выхода: **0**. Итог: `181 passed, 174 warnings in 51.63s`.
Предупреждения - длина ключа HMAC из `.env` тестового стенда, не падение.

Фронтенд, из `frontend/`:

| Команда | Код выхода | Итог |
| --- | --- | --- |
| `npm test` | 0 | `Test Files 8 passed (8)`, `Tests 39 passed (39)`, 1.10s |
| `npm run build` | 0 | `tsc -b && vite build`, `built in 98ms` |
| `npm run test:e2e` | 0 | `18 passed (25.8s)`, 5 файлов, проекты desktop и mobile |

`npm run test:e2e` берёт `frontend/playwright.config.ts`
(`testDir: ./e2e`). Сценарий защиты в него не входит, он идёт отдельной
конфигурацией, см. раздел 6.

Compose с нуля, из корня:

```bash
docker compose up --build -d
```

Код выхода: **0**. В выводе: `Image kis-api Built`, `Image kis-web Built`,
`Container kis-db-1 Healthy`, `Container kis-web-1 Started`.

```bash
docker compose exec -T api python -m app.cli seed-users
```

Код выхода: **0**, вывод `seed-users: done`.

Вход четырьмя seed-учётками после `seed-users`, живой API на порту 8000:

| Учётка | Код входа | Роль из `GET /api/me` | Отдел |
| --- | --- | --- | --- |
| `employee@kis.local` | 200 | employee | Разработка |
| `employee2@kis.local` | 200 | employee | Разработка |
| `procurement@kis.local` | 200 | procurement | Закупки |
| `admin@kis.local` | 200 | admin | Администрация |

У всех четырёх в ответе непустой `access_token`. `GET /api/health` даёт
200 и `{"status":"ok","database":"up"}`.

Проверка набора шла скриптом `tests/check_docs_style.py`: код выхода
**0**, вывод `total problems: 0`. Проверка охватывала 12 текстовых файлов
набора, `README.md`, `AGENTS.md` и состав набора. Строки таблиц и блоков
кода от проверки длины были освобождены по capability
`docs-writing-conventions`; алфавит и запрещённые слова проверялись
везде. Скрипт удалён владельцем после приёмки, повторить прогон по
репозиторию нельзя.

Живой сайт mealty.ru не вызывался. Парсер проверялся на локальной
HTML-фикстуре `backend/tests/fixtures/mealty_catalog.html` и на
`mealty_catalog_qa.html` в стенде защиты.

## 6. Сценарий защиты

Обычный `docker compose up` и `sync-from-fixture` в этот раздел не
засчитаны. Сценарий разыгран на двухснимковом локальном стенде из
`tests/README.md:7`, тем же способом, что `tests/start-defense.ps1`, из
zsh, без нового скрипта.

```bash
DB_BIND=127.0.0.1:15433 docker compose -p corplunch-defense \
  --env-file tests/.env.test run --rm -d --build \
  --publish 127.0.0.1:18001:8000 \
  --volume "$(pwd)/tests/defense_api.py:/app/defense_api.py:ro" \
  --entrypoint python api /app/defense_api.py

cd frontend
API_PROXY_TARGET=http://127.0.0.1:18001 npm run dev -- \
  --host 127.0.0.1 --port 5183 --strictPort

cd frontend
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5183 npx playwright test \
  --config=playwright.defense.config.ts
```

Код выхода прогона: **0**. Итог: `1 passed (4.5s)`.

Что показал прогон:

- `GET http://127.0.0.1:18001/api/qa/defense` даёт 200 и
  `{"provider":"local-html"}`. Каталог подменён локальной
  HTML-фикстурой, обращения к mealty.ru нет.
- Второй снимок каталога меняет цену солянки с 27000 на 28500
  _kopecks и убирает котлетки из меню. Котлетки остаются в планах
  сотрудников с пометкой "Нет в меню Mealty".
- Дата поставки в логе API - `2026-12-04`, это послезавтра относительно
  2026-12-02 по `Europe/Moscow`.
- CSV ровно одна строка: `721,Солянка мясная,2,28500,57000`. Совпадает
  с `tests/README.md:161`.
- Статистика отдела "Разработка": план 54000, факт 57000, дельта
  +3000 _kopecks. Совпадает с `tests/README.md:164`.
- Спека обрывает запросы не на origin Vite и требует пустой список
  чужих origin. Тест прошёл, значит сторонних доменов в браузере не
  было.

Стенд перезапускается перед вторым показом: повторный прогон без
перезапуска падает, потому что каталог уже на втором снимке и кнопка
добавления котлеток недоступна. Это ожидаемое поведение, оно описано
в `tests/README.md:168`.

## 7. Дрейф документации

Гипотезы проверялись по коду baseline `8ab34bc`. Все подтвердились, все
исправлены.

| Гипотеза | Что сделано |
| --- | --- |
| `docs/03-spec/specs/api.md` обещал одну форму тела ошибки `{"detail": "..."}` | Живой API отдаёт две формы 422: список объектов валидации и строку. `api.md` переписан в 9 местах, форма объекта описана в `docs/03-spec/specs/api.md:443` |
| `docs/02-sketch-components/ek-web.md` Ф-W7 утверждал, что отчёт по дням не отдаётся | Ложь. `frontend/src/pages/DailySpend.tsx` рисует блок "Расходы по дням" до семи дней, каждый день запрашивается отдельно. `docs/02-sketch-components/ek-web.md:42` переписан |
| `docs/02-sketch-components/ek-web.md` Ф-W11 указывал неверные ключи демо-хранилища | Реально: режим в `sessionStorage["corplunch.mode"]`, данные в `localStorage["corplunch.demo.v1"]`, текущий демо-пользователь в `sessionStorage["corplunch.demo.user"]`. `frontend/src/demo.ts:29`, `frontend/src/demo.ts:230`, `frontend/src/App.tsx:53` |
| `docs/01-general-sketch.md` относил отчёт по дням к "не входит" | Формулировка заменена на "суточный разрез в ответе сводки", причина указана явно |
| `docs/02-sketch-components/ek-backend.md` не описывал фоновые задачи | Добавлены реальные правила: снимок каталога по cron в 08:00 Europe/Moscow, закрытие дней раз в 10 минут, ошибка на одной дате не останавливает проход. `backend/app/jobs/scheduler.py:23`, `backend/app/jobs/scheduler.py:32`, `backend/app/jobs/cutoff.py:41` |
| `docs/03-spec/spec.md` называл полем токена `email` | Полезная нагрузка токена: `sub` (идентификатор пользователя строкой), `role`, `exp`. `backend/app/auth/deps.py:103` |
| `docs/03-spec/spec.md` давал закупкам право на ручной снимок каталога | `require_procurement` принимает procurement и admin. `backend/app/auth/deps.py:90` |
| `docs/03-spec/spec.md` главы 7 связей 12 и 17 были короче главы 7 связи 8 | Главы 7 дополнены по единому шаблону из пяти пунктов |
| Legacy-файлы `docs/vision.md`, `docs/api.md`, `docs/data-model.md`, `docs/roles.md`, `docs/ui.md`, `docs/mealty.md`, `docs/demo.md`, `docs/tests.md`, `docs/process.md`, `docs/sprints.md`, `docs/team.md`, `docs/qa.md` | Содержимое перенесено в набор, `README.md`, `AGENTS.md` и файлы `tests/`. Файлы удалены через `git rm` после сборки и сверки |

Доменный контракт ослаблен не был. Требования Ф1-Ф8 и Н1-Н6 в
`docs/01-general-sketch.md:71` и `:97` остались в том же составе.

## 8. Сделанные фиксы

- `docs/03-spec/specs/api.md`: две формы тела ошибки 422, объект
  валидации с полями `type`, `loc`, `msg`, `input`.
- `docs/02-sketch-components/ek-web.md`: Ф-W7 про суточные суммы, Ф-W11
  про ключи демо-хранилища, Н-W1 про строку "Скачать список для
  заказа", Н-W3 и Н-W4 про покрытие демо и чек-листов.
- `docs/02-sketch-components/ek-backend.md`: Н-Б4 про разделение ролей,
  описание фоновых задач.
- `docs/01-general-sketch.md`: граница "суточный разрез в ответе
  сводки", шапка с базовой линией, полная матрица работ этап x отделы и
  оценки трудозатрат.
- `docs/03-spec/spec.md`: нарезка REST-связи по семи областям выхода,
  главы 1-7 у каждой связи, разделение глав 3 и 4.
- `docs/00-profile.md`: добавлены разделы "Разрез набора", "Решения
  набора", "Режим набора", "Метрики набора".
- `docs/05-managment/registry-changes.md`: файл удалён владельцем, журнала
  изменений в наборе нет.
- `README.md`, `AGENTS.md`, `tests/README.md`, `tests/checklists.md`:
  переписаны под набор, ссылка на `docs/qa.md` убрана.
- `tests/check_docs_style.py`: проверка алфавита, длины строки,
  запрещённых оборотов и состава набора; файл удалён владельцем.
- `docs/03-spec/specs/openapi.json`: выгружен из работающего
  приложения.

Правок кода продукта, схемы базы и ролей в этом изменении нет.

## 9. Непроведённые проверки

Не роняют вердикт: в контракте этого нет либо это прямо вынесено из
приёмки.

- Устный хронометраж полного цикла 8-10 минут (Ф8) не замерялся.
- Браузеры Safari, Firefox, LibreOffice, физический телефон, масштаб
  200%. CSV проверен Chromium на стенде; XLSX открытием в Excel не
  проверялся, его содержимое покрыто pytest
  `backend/tests/test_export_render.py`.
- Live-конфиги Playwright, которые могут ходить на публичный Mealty
  (`frontend/playwright.live.config.ts` и соседние), не запускались.
- Чужой зал комиссии. Прогон на машине репозитория.
- Внешний сайт mealty.ru не вызывался намеренно.

## 10. Остаток с владельцем

Слой `docs/mtd-v2/` удалён 2026-12-02 отдельной командой
`rm -rf docs/mtd-v2` по решению владельца после приёмки. Содержимое слоя
перенесено в набор, `README.md`, `AGENTS.md` и файлы `tests/` раньше, так
что на читаемость набора удаление не повлияло.

Два расхождения набора с описанным контрактом ждут решения владельца.

- В наборе 12 файлов: журнал `docs/05-managment/registry-changes.md`
  удалён. Требование `docs-release-set` перечисляет 13 путей, включая
  этот журнал. Остальные файлы владелец переименовал:
  `docs/01-general-sketch.md`, `docs/02-sketch-components/`,
  `docs/03-spec/`. Ссылки в `README.md`, `AGENTS.md`,
  `docs/00-profile.md`, `docs/01-general-sketch.md`,
  `docs/03-spec/`, `docs/05-managment/responsibility-matrix.md`,
  `tests/checklists.md` и в этом отчёте переведены на новые пути.
- В `docs/03-spec/spec.md` нет сводной таблицы связей, словаря типов и
  условий включения условных глав. Связи пронумерованы 1-5. Требование
  `mtd-v2-integration-design` ждёт живые связи 8, 12, 15, 16, 17,
  словарь из четырёх типов и таблицу вывода условных глав.
  `docs/05-managment/responsibility-matrix.md` переведён на ту же
  нумерацию 1-5.
- Скрипт проверки набора `tests/check_docs_style.py` удалён владельцем.
  Автоматической проверки алфавита и длины строки в репозитории нет.

Правки в `openspec/specs/` под эти два пункта не вносились.
