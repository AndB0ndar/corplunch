# QA: интеграция cutoff после обновления backend

## Закрытие QA-CUTOFF-01 и QA-CUTOFF-02 - 18.10.2026

Серверная приёмка после фикса редактируемости. Стенд поднят `docker compose up --build`. Pytest выполнен внутри контейнера `api` (тесты скопированы в контейнер, dev-зависимости установлены; образ по-прежнему не включает `tests/test_*.py`).

**Итог pytest: 153 passed, 0 failed, 0 skipped, 0 xfailed.** Ruff `check` на `app` и `tests` проходит. [JUnit](qa-evidence/cutoff-fix-compose-pytest.xml).

Счётчик 17.10 (141 тест: 136 passed, 1 failed, 3 skipped, 1 xfailed) устарел: набор вырос, маршрут `place` уже есть, поэтому три прежних skip не воспроизводятся. Ожидание "137 passed и 3 skip" из плана фикса тоже устарело. Критерий "без failed и без xfail" выполнен.

| Проверка | Результат |
| --- | --- |
| QA-CUTOFF-01 | Закрыт этим изменением. Тест без `xfail` входит в [полный прогон](qa-evidence/cutoff-fix-compose-pytest.xml). Повторно зафиксированы пустой шаблон (`id=null`, `items=[]`, `editable=false`), `403` `Cutoff passed` и отсутствие строки плана: [junit](qa-evidence/cutoff-01-assertions.xml) |
| QA-CUTOFF-02 | Закрыт `db36e1c` (`INSERT ... ON CONFLICT DO NOTHING` в `get_or_create_settings`). Три подряд зелёных прогона: [1](qa-evidence/cutoff-02-rerun-1.xml), [2](qa-evidence/cutoff-02-rerun-2.xml), [3](qa-evidence/cutoff-02-rerun-3.xml); тот же тест есть в [полном регрессе](qa-evidence/cutoff-fix-compose-pytest.xml) |
| Живой сценарий QA-CUTOFF-01 | 18.10.2026, `http://localhost:8000`, дата `2026-11-27`: cutoff -> 200 `locked`; новый сотрудник GET `editable=false`, `id=null`; PUT -> 403 `Cutoff passed`; повторный GET по-прежнему `id=null` |

`--runxfail` для QA-CUTOFF-01 больше не используется: отметка `xfail` снята.

## Повторная приёмка этапа 2 - 17.10.2026

Исторический прогон. Дефекты ниже закрыты секцией от 18.10.2026; цифры этого дня не переписывались.

Версия: `5407d48` + локальные изменения frontend/QA. Корневой Compose, `tests/.env.test`, отдельный проект `corplunch-tests`; pytest использует БД `corplunch_test`. Дубликатов Compose в `qa/` нет. Frontend - Vite 5181, настоящий API - 18000, браузер - Edge. Срок приёма сотруднику не показывается: согласованный бейдж "Приём закрыт".

**Frontend и live-проверки проходят; полная серверная приёмка не пройдена.** Итог pytest: **136 passed, 1 failed, 3 skipped, 1 xfailed**. Воспроизведены открытые QA-CUTOFF-01 и QA-CUTOFF-02, описанные ниже. Ожидаемый сбой `xfail` не считается успешной проверкой. Три пропуска относятся к будущему API `place` и не записываются как дефекты.

| Проверка | Результат и доказательство |
|---|---|
| Frontend lint, production build, Prettier | PASS; дополненный тест отдельно проверен ESLint/Prettier |
| Unit: API, форматирование, HTML-фикстура, демо, экспорт, каталог и админка | [33 passed](qa-evidence/regression-2026-10-17/unit.json) |
| Регресс desktop/mobile: админка, календарь, сценарий двух сотрудников, cutoff и ошибки API | [16 passed](qa-evidence/regression-2026-10-17/frontend.json); демо и HTTP-подмены |
| Дополненные проверки точных цен 200->250 ₽ и 200->150 ₽, охры, серых заблокированных +/-, сумм 600 ₽ / 400 ₽ без снятого блюда | [2 passed, desktop/mobile](qa-evidence/regression-2026-10-17/planning-final.json); HTTP-подмены |
| Вход четырёх учёток, неверный пароль, роли, отсутствие/невалидность JWT | [11 live passed](qa-evidence/regression-2026-10-17/login-live.json) |
| Админка: настройки, отделы, создание/редактирование сотрудника, сохранение отключённого статуса | [2 live passed](qa-evidence/regression-2026-10-17/admin-live.json) |
| План сохраняется и восстанавливается после перезагрузки | [1 live passed](qa-evidence/regression-2026-10-17/plans-live.json) |
| До тестового cutoff PUT 200; после PUT 403, открытая страница блокируется и отбрасывает несохранённый qty | [1 live passed](qa-evidence/regression-2026-10-17/cutoff-live.json) |
| Снятое блюдо получает unavailable; в сохранённом общем заказе только 2 порции доступного блюда x 42500 коп. = 85000 коп. | PASS для procurement и admin в [серверном XML](qa-evidence/regression-2026-10-17/backend.xml); настоящий FastAPI + PostgreSQL, подменён только MealtyProvider |
| Новый план после досрочного ручного закрытия | QA-CUTOFF-01: xfail; [явное воспроизведение без xfail](qa-evidence/regression-2026-10-17/manual-cutoff.xml) |
| Два одновременных cutoff на БД без settings | QA-CUTOFF-02: FAIL, `UniqueViolationError: settings_pkey`, [серверный XML](qa-evidence/regression-2026-10-17/backend.xml) |

Скриншоты: [desktop](qa-evidence/regression-2026-10-17/planning-desktop.png), [мобильный состав](qa-evidence/regression-2026-10-17/planning-mobile.png), [до cutoff](qa-evidence/regression-2026-10-17/before-cutoff.png), [после cutoff](qa-evidence/regression-2026-10-17/after-cutoff.png). Просмотр мобильного скриншота подтвердил читаемые бейджи и отсутствие наложений. Живая проверка подтверждает временную блокировку, но не выполнение фоновой 10-минутной задачи; job проверяется pytest.

Из нового backend прошли тесты рендера CSV/XLSX, включая чтение XLSX через openpyxl. Это не ручное открытие в Excel. Дополнительное замечание к тестовым данным: в `backend/tests/fixtures/order_summary.json` сумма строк и сотрудников равна 234000 коп., а `totals.actual_kopecks` - 170000 коп. Рендер не использует totals, поэтому его тесты это расхождение не обнаруживают. Фикстура не доказывает согласованность итогов сводки.

Убрана лишняя локальная установка часов в тесте job: обновлённый upstream уже задаёт `FIXED_NOW` через `_tick`. Продуктовый backend в этой доработке не менялся. Первый запуск Vitest в песочнице Windows завершился ENOENT временных файлов; повторный запуск вне песочницы прошёл. Все результаты выше относятся к фактическим завершённым прогонам.

## Предыдущий прогон - 16.10.2026

Дата: 16.10.2026. Версия: `3c23865` + текущие изменения frontend/QA. Стенд - корневой Compose с `tests/.env.test`, PostgreSQL 16, Vite 5181, API 18000. Проверки браузера: Edge/Chromium, desktop 1280x720 и эмуляция iPhone 13 (390x664). Точные параметры и результаты - в JSON ниже.

## Исправлено в нашей части

- Frontend принимает типизированный `CutoffResult`; демо возвращает тот же контракт.
- `sync=ok` сообщает об обновлённых ценах; `sync=skipped` предупреждает об использовании сохранённого каталога. `already_closed=true` сообщает о повторном закрытии без ложной ошибки Mealty.
- Live-тест сохраняет проверку `dish_id`, `qty`, `planned_price_kopecks`, допускает изменение фактических цен и доступности после job. Для рассчитанного плана проверяет фактическую сумму без снятых блюд.
- В тесте обработки ошибок job зафиксированы часы: он больше не зависит от календарной даты запуска.
- Параллельный серверный тест дожидается обеих задач даже при исключении. Ошибка backend продолжает проваливать тест, но не оставляет задачу работать во время очистки таблиц.

## Выполненный чек-лист

Итог: **33 frontend unit**, **16 браузерных**, **15 live** - PASS; lint, Prettier и production-сборка проходят. Финальный серверный регресс: **123 passed, 1 xfailed**, Ruff проходит. [Итоговый XML](qa-evidence/cutoff-2026-10-16/backend-final.xml). `xfail` соответствует открытому QA-CUTOFF-01 и не означает исправление backend. QA-CUTOFF-02 в финальном прогоне не повторился, серверная причина гонки не изменена.

| Сценарий | Способ проверки | Результат |
|---|---|---|
| Сообщения `ok`, `skipped`, `already_closed`; очистка сообщения при смене даты | Браузер, HTTP-подмены, desktop/mobile | PASS, 6 новых сценариев |
| Повторный cutoff в демо возвращает `already_closed=true`, нулевые счётчики и не меняет заказ | Vitest | PASS |
| Вход четырёх учёток, неверный пароль, отсутствие/невалидность токена, права | Настоящий HTTP API | PASS, 11 сценариев |
| Админка: настройки, отделы, пользователи, сохранение `is_active` | Настоящий HTTP API | PASS, 2 сценария |
| Сохранение плана и перезагрузка | Настоящий HTTP API | PASS, 1 сценарий |
| Сохранение до cutoff, 403 после, блокировка открытого UI с несохранённым qty | Настоящий HTTP API | PASS, 1 сценарий |
| Ручной cutoff для procurement и admin, рост цены 410->425 ₽, снятие второго блюда, повторное закрытие | Настоящий FastAPI через ASGI + PostgreSQL; только MealtyProvider подменён данными HTML-фикстуры | PASS, 2 новых сценария |
| Общий заказ содержит только 2 порции доступного блюда по 42500 коп.; итог 85000 коп. | Проверка сохранённых `office_order_items` в PostgreSQL | PASS |
| Ошибка Mealty закрывает день по сохранённому каталогу | Существующие серверные HTTP/service-тесты с подменой провайдера | PASS |
| Новый сотрудник создаёт план после ручного закрытия | Настоящий FastAPI через ASGI + PostgreSQL | FAIL - QA-CUTOFF-01 |

Экран сводки проверен с HTTP-подменой GET сводки. Это не приёмка отсутствующего на `3c23865` API чтения сводки. Сохранённый общий заказ проверен непосредственно в БД. Live-проверка временного запрета не доказывает выполнение фоновой 10-минутной задачи; её алгоритм проверяется pytest. Исторический отчёт от 05.10 относится к прежней версии.

## QA-CUTOFF-01 - новый план после досрочного закрытия

**Статус:** закрыт 18.10.2026 этим изменением. **Приоритет:** высокий. **Ответственный за исправление:** backend.

**Предусловия:** дата доставки через 30 дней, обычный дедлайн не наступил. Сотрудник A сохранил одну позицию, у сотрудника B плана нет.

**Шаги:**
1. Закупки вызывают `POST /api/orders/{date}/cutoff` -> 200, заказ закрыт.
2. Сотрудник B вызывает `GET /api/plans/{date}`.
3. Сотрудник B отправляет `PUT /api/plans/{date}` с одной позицией.

**Ожидание:** `editable=false`, PUT -> 403, согласно [контракту ручного cutoff](../../03-spec/specs/api.md).

**Факт:** GET возвращает `editable=true`, PUT -> 200. Новый план появляется после фиксации общего заказа и не включается в уже созданный снимок.

**Причина по коду:** проверка редактирования учитывает время и статус личного плана, но не наличие закрытого общего заказа. Frontend следует серверному `editable`.

**Воспроизведение до фикса:** после подготовки тестового контейнера по [инструкции](../../../tests/README.md) тест падал без отметки `xfail`. [Первичное воспроизведение](qa-evidence/cutoff-2026-10-16/cutoff-first.xml): 8 passed, 1 failed. Отметка `xfail(strict=True)` снята вместе с исправлением; `--runxfail` больше не нужен. Закрытие подтверждено [прогоном 18.10.2026](qa-evidence/cutoff-fix-compose-pytest.xml).

## QA-CUTOFF-02 - гонка первичного создания настроек

**Статус:** закрыт коммитом `db36e1c` (`fix(settings): race-safe get_or_create for singleton row`). Подтверждено 18.10.2026 тремя подряд зелёными прогонами `test_concurrent_cutoffs_create_exactly_one_order`: [1](qa-evidence/cutoff-02-rerun-1.xml), [2](qa-evidence/cutoff-02-rerun-2.xml), [3](qa-evidence/cutoff-02-rerun-3.xml), плюс тот же тест в [полном регрессе](qa-evidence/cutoff-fix-compose-pytest.xml). **Ответственный за исправление:** backend.

На пустой тестовой базе два одновременных cutoff вызывают создание singleton-настроек. В первом полном прогоне `test_concurrent_cutoffs_create_exactly_one_order` упал с `UniqueViolationError: settings_pkey`: обе сессии попытались вставить строку `id=1`. В `get_or_create_settings` последовательность SELECT -> INSERT не защищена от такого соревнования.

Ожидается успешная обработка обоих вызовов с одним общим заказом. Воспроизведение: `pytest -q tests/test_orders_service.py::test_concurrent_cutoffs_create_exactly_one_order`; единичный успешный прогон не опровергает гонку.

Первый прогон также дал ошибку очистки и последующий сбой квоты: параллельная задача продолжала работать после падения первой. Ожидание обеих задач исправлено в тесте; тест квоты отдельно прошёл. [Первый полный прогон](qa-evidence/cutoff-2026-10-16/backend-first-regression.xml) сохранён как доказательство, его каскадные сбои не считаются отдельными продуктовыми дефектами.

## Доказательства frontend и live

- [16 браузерных сценариев](qa-evidence/cutoff-2026-10-16/frontend-results.json).
- [Предупреждение desktop](qa-evidence/cutoff-2026-10-16/stored-snapshot-desktop.png), [mobile](qa-evidence/cutoff-2026-10-16/stored-snapshot-mobile.png), [повторное закрытие](qa-evidence/cutoff-2026-10-16/already-closed.png).
- [Вход](qa-evidence/cutoff-2026-10-16/login-live-results.json), [админка](qa-evidence/cutoff-2026-10-16/admin-live-results.json), [план](qa-evidence/cutoff-2026-10-16/plans-live-results.json), [cutoff](qa-evidence/cutoff-2026-10-16/cutoff-live-results.json).
- [До cutoff](qa-evidence/cutoff-2026-10-16/before-cutoff.png) и [после](qa-evidence/cutoff-2026-10-16/after-cutoff.png).
