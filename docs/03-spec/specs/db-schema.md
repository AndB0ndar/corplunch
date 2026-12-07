# Спецификация интерфейса: схема данных CorpLunch

**Версия:** 1.0
**Связь набора:** `db:schema` -> `backend`

## Подключение

- DATABASE_URL из окружения.
- Драйвер: asyncpg.
- Доступ через SQLAlchemy 2 и AsyncSession.
- Версия схемы: Alembic.
- Миграции применяются при старте процесса.
- web к базе не подключён.

## Таблицы

### departments

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| name | VARCHAR(255) | нет |  |  |

Уникальности: нет.
Индексы: нет.

### users

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| email | VARCHAR(320) | нет |  |  |
| password_hash | VARCHAR(255) | нет |  |  |
| full_name | VARCHAR(255) | нет |  |  |
| role | VARCHAR | нет |  | Enum user_role |
| department_id | INTEGER | да |  | FK departments.id |
| daily_limit_kopecks | INTEGER | да |  |  |
| is_active | BOOLEAN | нет | true |  |

Уникальности: uq_users_email (email).
Индексы: ix_users_email (email).

### settings

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет |  | PK, singleton id=1 |
| cutoff_time | VARCHAR(5) | нет | "16:00" |  |
| timezone | VARCHAR(64) | нет | "Europe/Moscow" |  |
| mealty_city | VARCHAR(128) | нет | "Москва" |  |
| daily_limit_kopecks | INTEGER | да |  |  |
| catalog_sync_per_day | INTEGER | нет | 2 |  |

Уникальности: нет (id фиксирован).
Индексы: нет.

### catalog_sync_runs

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| ran_at | TIMESTAMPTZ | нет |  |  |

Уникальности: нет.
Индексы: ix_catalog_sync_runs_ran_at (ran_at).

### dishes

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| source | VARCHAR(32) | нет |  |  |
| external_id | VARCHAR(64) | нет |  |  |
| seller_product_id | VARCHAR(64) | да |  |  |
| name | TEXT | нет |  |  |
| subtitle | TEXT | нет |  |  |
| description | TEXT | да |  |  |
| category | VARCHAR(128) | нет |  |  |
| price_kopecks | INTEGER | нет |  |  |
| old_price_kopecks | INTEGER | да |  |  |
| weight_g | INTEGER | да |  |  |
| proteins | NUMERIC(12,2) | да |  |  |
| fats | NUMERIC(12,2) | да |  |  |
| carbs | NUMERIC(12,2) | да |  |  |
| calories | NUMERIC(12,2) | да |  |  |
| image_url | TEXT | да |  |  |
| available | BOOLEAN | нет |  |  |

Уникальности: uq_dishes_source_external_id (source, external_id).
Индексы: нет (кроме PK).

### price_history

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| dish_id | INTEGER | нет |  | FK dishes.id |
| price_kopecks | INTEGER | нет |  |  |
| recorded_at | TIMESTAMPTZ | нет |  |  |

Уникальности: нет.
Индексы: ix_price_history_dish_id_recorded_at (dish_id, recorded_at).

### meal_plans

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| user_id | INTEGER | нет |  | FK users.id |
| delivery_date | DATE | нет |  |  |
| status | VARCHAR | нет |  | Enum plan_status |
| office_order_id | INTEGER | да |  | FK office_orders.id |

Уникальности: uq_meal_plans_user_id_delivery_date (user_id, delivery_date).
Индексы: ix_meal_plans_delivery_date_status (delivery_date, status),
ix_meal_plans_office_order_id (office_order_id).

### plan_items

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| plan_id | INTEGER | нет |  | FK meal_plans.id (CASCADE) |
| dish_id | INTEGER | нет |  | FK dishes.id |
| qty | INTEGER | нет |  | >=1 |
| planned_price_kopecks | INTEGER | нет |  |  |
| actual_price_kopecks | INTEGER | да |  |  |
| unavailable | BOOLEAN | нет | false |  |

Уникальности: uq_plan_items_plan_id_dish_id (plan_id, dish_id).
Индексы: нет.
Ограничения: ck_plan_items_qty_min.

### office_orders

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| delivery_date | DATE | нет |  |  |
| status | VARCHAR | нет |  | Enum office_order_status |
| placed_at | TIMESTAMPTZ | да |  |  |
| placed_by_user_id | INTEGER | да |  | FK users.id |

Уникальности: uq_office_orders_delivery_date (delivery_date).
Индексы: нет.

### office_order_items

| имя | тип | nullable | default | примечание |
|-----|-----|----------|---------|------------|
| id | INTEGER | нет | autoincrement | PK |
| office_order_id | INTEGER | нет |  | FK office_orders.id |
| dish_id | INTEGER | нет |  | FK dishes.id |
| qty | INTEGER | нет |  | >=1 |
| unit_price_kopecks | INTEGER | нет |  |  |
| line_total_kopecks | INTEGER | нет |  |  |

Уникальности: uq_office_order_items_office_order_id_dish_id
(office_order_id, dish_id).
Индексы: нет.
Ограничения: ck_office_order_items_qty_min.

## Уникальные ограничения

- dishes (source, external_id)
- meal_plans (user_id, delivery_date)
- plan_items (plan_id, dish_id)
- office_orders (delivery_date)
- users (email)
- office_order_items (office_order_id, dish_id)

## Индексы

- ix_users_email: поиск пользователя по email (логин).
- ix_catalog_sync_runs_ran_at: сортировка запусков синхронизации по времени.
- ix_price_history_dish_id_recorded_at: история цен по блюду.
- ix_meal_plans_delivery_date_status: планы по дате и статусу.
- ix_meal_plans_office_order_id: связь планов с заказом.

## Статусы

Хранятся как строки (Enum, native_enum=False).

PlanStatus: draft -> priced -> included_in_order.
OfficeOrderStatus: locked -> exported -> placed.

Enum-типы допускают PlanStatus.locked и OfficeOrderStatus.collecting,
но код их не записывает: закрытие приёма переводит планы сразу в
priced, а строка заказа появляется со статусом locked.

## Правило цены

Источник цены: dishes.price_kopecks. Копия в план:
plan_items.planned_price_kopecks.
Фактическая после синхронизации: actual_price_kopecks. Недоступное блюдо:
unavailable=true (не удаляется). Все денежные столбцы - INTEGER (копейки).
Float запрещён.

## Типы времени и дат

delivery_date - DATE (YYYY-MM-DD). Метки времени - TIMESTAMPTZ.
Часовой пояс офиса: Europe/Moscow.
