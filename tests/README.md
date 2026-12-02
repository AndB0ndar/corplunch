# Тестовый стенд

Используется корневой `docker-compose.yml`. Отличия от обычного запуска заданы в `.env.test`: имя проекта `corplunch-tests`, локальные порты и учебное окружение API. Второго Compose нет. `.env.test` содержит только публичные тестовые значения и хранится в Git; настоящие секреты сюда не добавлять.

Имя проекта отделяет контейнеры, сеть и тома PostgreSQL от обычного приложения. Выполняйте команды из корня репозитория. Для защиты скрипт задаёт отдельное имя проекта и отдельный том.

## Стенд защиты

В первом окне PowerShell запустите API. Дождитесь сообщения Uvicorn о запуске.

```powershell
.\tests\start-defense.ps1
```

Используется корневой Compose с проектом `corplunch-defense`. PostgreSQL слушает локальный порт 15433, API — 18001. Скрипт применяет миграции и загружает четыре учётные записи и исходный HTML-каталог. При закрытии заказов тестовый провайдер читает второй локальный снимок, в котором котлетки сняты, и задаёт солянке цену 285 ₽. Фоновая задача выключена. Браузер получает данные через обычные маршруты приложения.

Во втором окне запустите интерфейс. При первой установке зависимостей выполните `npm ci` в каталоге frontend.

```powershell
Set-Location frontend
$env:API_PROXY_TARGET='http://127.0.0.1:18001'
npm run dev -- --host 127.0.0.1 --port 5183 --strictPort
```

Откройте http://127.0.0.1:5183 и войдите по почте и паролю из раздела "Сценарий защиты" ниже. Для автоматической проверки вместо ручного сценария выполните в третьем окне:

```powershell
Set-Location frontend
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5183'
$env:PLAYWRIGHT_CHANNEL='msedge'
npx playwright test --config=playwright.defense.config.ts
```

Каждый прогон сохраняет заказ в учебной базе и переводит каталог ко второму снимку. Перед следующим показом остановите API через Ctrl+C и снова запустите первый скрипт. Он восстановит исходный каталог. Для ручного показа выберите свободную дату начиная с послезавтра, автотест выберет её сам. По окончании остановите API и Vite через Ctrl+C, затем выполните `docker compose -p corplunch-defense --env-file tests/.env.test stop db`.

## Браузерные проверки с настоящим API

```powershell
docker compose --env-file tests/.env.test up -d --build db api
docker compose --env-file tests/.env.test exec -T api python -m app.cli seed-users
docker compose --env-file tests/.env.test exec -T api python -m app.cli sync-from-fixture
```

API: `http://127.0.0.1:18000`; PostgreSQL: `127.0.0.1:15432`. Штатный entrypoint применяет миграции и запускает API. `.gitattributes` сохраняет LF в entrypoint при checkout на Windows.

В первом терминале:

```powershell
Set-Location frontend
npm ci
$env:API_PROXY_TARGET='http://127.0.0.1:18000'
npm run dev -- --host 127.0.0.1 --port 5181 --strictPort
```

Во втором терминале:

```powershell
Set-Location frontend
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:5181'
$env:PLAYWRIGHT_CHANNEL='msedge'
npx playwright test --config=playwright.live.config.ts
npx playwright test --config=playwright.admin-live.config.ts
npx playwright test --config=playwright.plans-live.config.ts
npx playwright test --config=playwright.cutoff-live.config.ts
npx playwright test --config=playwright.orders-live.config.ts
```

JSON-результаты — `tests/results/` (игнорируются Git), скриншоты — `frontend/test-results/`. Для Chromium вместо установленного Edge выполнить `npx playwright install chromium` и убрать `PLAYWRIGHT_CHANNEL`. Демонстрационные пользователи и пароли — в корневом README. Live-сценарии создают тестовых сотрудников/отделы; настройки после проверки восстанавливаются.

Проверка плана использует каталог из локальной HTML-фикстуры, сохраняет блюдо через UI и проверяет состав/цены после перезагрузки. Исходный состав восстанавливается через API. `sync-from-fixture` не обращается к Mealty.

Проверка cutoff временно задаёт ближайшее время закрытия на изолированном стенде, сохраняет план нового тестового сотрудника и ожидает настоящий переход через границу. Проверяет блокировку уже открытого UI с несохранёнными изменениями и ответ `PUT /api/plans/{date}` → 403. Занимает до двух минут; запускать последовательно с другими live-проверками, поскольку настройки общие. В `finally` восстанавливает настройки и отключает тестового сотрудника; его план остаётся в тестовой базе. Результат — `tests/results/cutoff-results.json`.

Проверка закупок запускается последовательно на desktop/mobile с настоящим API: создаёт двух сотрудников и их планы на свободную будущую дату, раскрывает составы, закрывает приём, скачивает CSV/XLSX и проверяет повторный `place` от другого пользователя. После проверки сотрудники отключены, размещённые заказы остаются в тестовой базе. `sync` и `cutoff` могут обращаться к публичному Mealty; этот отдельный live-конфиг не входит в CI. При 429/502 обновления тест проверяет видимую ошибку и использует сохранённый каталог; результат `sync_http` записан в приложении `observations` JSON-отчёта. Для сценария нужен хотя бы один доступный товар после закрытия. Файлы — `frontend/test-results/live-orders/`, отчёт — `tests/results/orders-results.json`.

Чтобы повторить открытие файлов в установленном Microsoft Excel на Windows, из корня проекта сначала извлечь наблюдения последнего live-прогона:

```powershell
$run = Get-Content tests/results/orders-results.json -Raw | ConvertFrom-Json
foreach ($spec in $run.suites.specs) {
    foreach ($test in $spec.tests) {
        $folder = Get-ChildItem frontend/test-results/live-orders -Directory | Where-Object Name -Like "*-$($test.projectName)"
        $attachment = $test.results[-1].attachments | Where-Object name -EQ observations
        if (-not $attachment.body -or -not $folder) { throw 'Нет успешного live-прогона или выгрузок' }
        $json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($attachment.body))
        [IO.File]::WriteAllText((Join-Path $folder.FullName 'observations.json'), $json, [Text.UTF8Encoding]::new($false))
        ./tests/check_excel_exports.ps1 -EvidenceDirectory $folder.FullName
    }
}
```

Скрипт создаёт отдельный скрытый экземпляр Excel, открывает XLSX без восстановления и без сохранения, проверяет два листа и значения против API. CSV импортируется как UTF-8 с запятой, независимо от регионального разделителя Windows. Проверяется содержимое ячеек, а не оформление печати; результат — `excel-results.json` рядом с файлами. В API-выгрузке цены остаются целыми копейками согласно контракту, на экране показаны рубли. Без установленного Excel эта проверка недоступна; чтение ZIP/XML в Playwright её не заменяет.

Если нужен web в Docker, запустить `docker compose --env-file tests/.env.test up -d --build web`. Адрес — `http://127.0.0.1:15173`; для Playwright задать этот `PLAYWRIGHT_BASE_URL` вместо 5181.

## Статистика: настоящий API без Mealty

После запуска тестового `db api` и `seed-users` подготовить фиксированные данные (из корня проекта):

```powershell
docker compose --env-file tests/.env.test cp tests/seed_stats.py api:/app/seed_stats_qa.py
if ($LASTEXITCODE -ne 0) { throw 'Не удалось скопировать фикстуру' }
$statsSeed = docker compose --env-file tests/.env.test exec -T api python /app/seed_stats_qa.py
if ($LASTEXITCODE -ne 0) { throw 'Не удалось подготовить данные статистики' }
New-Item -ItemType Directory -Force tests/results | Out-Null
[IO.File]::WriteAllText((Join-Path (Get-Location) 'tests/results/stats-seed.json'), ($statsSeed -join "`n"), [Text.UTF8Encoding]::new($false))
```

Затем в терминале frontend с `PLAYWRIGHT_BASE_URL`, направленным на Vite с тестовым API:

```powershell
npx playwright test --config=playwright.stats-live.config.ts
```

Сценарий запускается в Edge/Chromium на desktop и mobile. Проверяет настоящие HTTP-ответы статистики, четыре роли/учётки и анонимный доступ, период включительно, отдел, пустые выборки, 422, итог и дельту, отсутствие снятого блюда в суммах, уникальность изменений цен, таблицы и фильтры UI. Результат — `tests/results/stats-results.json`, скриншоты — `frontend/test-results/live-stats/`. JWT не сохраняются в доказательствах; trace выключен.

Фикстура через ORM создаёт в изолированной базе новые отделы, трёх неактивных сотрудников без рабочего пароля, блюда и планы с фиксированными историческими ценами. Выбирает свободный диапазон начиная с января 2040 года; повторный запуск использует следующий свободный диапазон и обновляет manifest. Существующие записи не удаляет. Тестовые блюда неактивны в каталоге. Данные остаются в тестовой базе. Скрипт проверяет учебное окружение `tests/.env.test`; не запускать его в общей базе.

HTTP не подменяется, но исходные статусы, цены и `unavailable` задаются фикстурой: этот сценарий проверяет чтение статистики, а не работу парсера или cutoff. Переход cutoff → сводка → статистика отдельно проверяет серверный `test_closed_day_matches_order_totals_and_repeat_is_readonly` в `backend/tests/test_stats_summary.py`.

## Серверные проверки

Тесты исключены из runtime-образа. Для запуска в тестовом контейнере скопировать содержимое каталога, включая точку после `tests/`, чтобы не создать вложенный `tests/tests`:

```powershell
docker compose --env-file tests/.env.test cp backend/tests/. api:/app/tests
docker compose --env-file tests/.env.test exec -T api pip install -r requirements-dev.txt
docker compose --env-file tests/.env.test exec -T api python -m pytest -q
```

Pytest использует отдельную базу `corplunch_test` в тестовом PostgreSQL и пересоздаёт её таблицы. Это не база приложения `corplunch`.

## Какие проверки используют моки

- `frontend/e2e/cutoff-result.spec.ts` проверяет сообщения `ok` / `skipped` / `already_closed` на desktop/mobile с HTTP-подменами. Входит в обычный `npm run test:e2e`.
- `backend/tests/test_orders_cutoff.py` вызывает настоящий FastAPI через ASGI и PostgreSQL, подменяя только MealtyProvider. Проверяет ручное закрытие для закупок/админа, изменение цены, снятие блюда, сохранённый общий заказ и запрет нового плана после досрочного закрытия. Описание в артефактах тестов.
- Live-тест cutoff сравнивает сохранённые `dish_id`, `qty` и плановые цены. Фактические цены и `unavailable` могут измениться после фонового закрытия; для рассчитанного плана отдельно проверяется фактическая сумма без недоступных позиций. Этот тест не ждёт 10-минутного задания и сам по себе не доказывает его выполнение; job покрыт серверными тестами.

- Изолированные frontend-тесты подменяют API; браузерные сценарии обработки ошибок используют HTTP-подмены.
- Серверные тесты каталога используют HTML-фикстуры и подмену внешнего провайдера, без запросов к Mealty.
- Интеграционные тесты auth/users/settings, миграций и upsert используют PostgreSQL. В проекте есть `sqlalchemy.dialects.postgresql.insert`, asyncpg и проверки `pg_catalog`; SQLite не заменяет эти проверки. Мок сессии тоже не проверяет миграции и фактическое сохранение.

После работы остановить Vite через Ctrl+C и выполнить:

```powershell
docker compose --env-file tests/.env.test stop
```

Тома с тестовыми данными сохраняются. При переходе со старого стенда сначала остановить его контейнеры `corplunch-login-qa-api-1` и `corplunch-login-qa-db-1`, если они ещё запущены: старый API также занимал порт 18000. Исторические доказательства в артефактах тестов описывают окружение соответствующего прогона.

## Сценарий защиты

Выберите свободную дату доставки начиная с послезавтра по Europe/Moscow.

employee сохраняет солянку и котлетки из морепродуктов (68000 _kopecks).
employee2 сохраняет одну солянку (27000 _kopecks).

После ручного cutoff солянка меняет цену с 27000 на 28500 _kopecks.
Котлетки получают unavailable и пометку "Нет в меню Mealty".

CSV содержит одну строку блюда external_id 721, qty 2,
line_total_kopecks 57000 (570 rub в UI).

В статистике для отдела "Разработка": plan 54000 _kopecks,
fact 57000 _kopecks, delta +3000 _kopecks. Показаны оба сотрудника,
солянка в топе, график 570 rub за день.

При смене снимка каталога на второй fixture: цены обновляются,
недоступные блюда исключены из сумм закупки, но сохранены в планах
сотрудников с предупреждением. Цифры плана/факта/дельты и CSV
должны совпасть с ответами API и файлами экспорта.

## Инвентарь тестов и команды запуска

Серверные тесты (pytest):
- backend/tests/test_auth.py, test_users.py, test_departments.py,
  test_admin_access.py, test_user_active_status.py
  - auth, роли, 401/403.
- test_health.py, test_openapi.py, test_alembic.py - health, OpenAPI,
  миграции.
- test_mealty_parser.py, test_catalog_upsert.py, test_catalog_http.py,
  test_catalog_sync_job.py - парсер, upsert, sync, квота 429.
- test_meal_plans.py, test_orders_cutoff.py, test_cutoff_job.py,
  test_contract_plans_orders.py - план, cutoff, права.
- test_orders_summary.py, test_orders_summary_http.py,
  test_export_render.py, test_export_live_dto.py
  - сводка, CSV/XLSX.
- test_stats_summary.py - статистика план/факт/дельта.
- test_quota.py, test_settings.py - настройки.

Команды:
docker compose --env-file tests/.env.test up -d --build db api
docker compose --env-file tests/.env.test exec -T api python -m app.cli seed-users
docker compose --env-file tests/.env.test exec -T api python -m app.cli sync-from-fixture
docker compose --env-file tests/.env.test cp backend/tests/. api:/app/tests
docker compose --env-file tests/.env.test exec -T api pip install -r requirements-dev.txt
docker compose --env-file tests/.env.test exec -T api python -m pytest -q

Frontend unit (Vitest):
frontend/src/api.test.ts, format.test.ts, demo*.test.ts, fixture.test.ts

Playwright e2e (входит в CI):
frontend/e2e/cutoff-result.spec.ts, workflows.spec.ts,
admin-settings.spec.ts, orders.spec.ts, planning.spec.ts

Playwright e2e-live (не в CI):
frontend/e2e-live/*.spec.ts
- login, plans, cutoff, orders, stats, defense, admin

Скрипты frontend/package.json:
npm ci
npm run lint
npm run format:check
npm test
npm run build
npm run test:e2e

CI (.github/workflows/ci.yml):
frontend lint + format + test + build + e2e (Chromium);
backend pytest на PostgreSQL 16. Mealty не используется.

## Запуск фронтенда

Из frontend/ (Node.js 22.13+):
npm ci
npm run dev

Открыть http://localhost:5173.
Vite проксирует /api на http://localhost:8000
(Compose: API_PROXY_TARGET=http://api:8000).

Для live:
$env:API_PROXY_TARGET='http://127.0.0.1:18000'
npm run dev -- --host 127.0.0.1 --port 5181 --strictPort

Playwright использует PLAYWRIGHT_BASE_URL
и PLAYWRIGHT_CHANNEL=msedge
или npx playwright install chromium.
