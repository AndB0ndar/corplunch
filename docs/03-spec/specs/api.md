# Спецификация интерфейса: HTTP API

**Связь набора:** `backend:api -> web:api-client`
**Связь с:** `docs/03-spec/specs/jwt.md` версия 1.0,
`docs/03-spec/specs/export-file.md` версия 1.0
**Машинная версия:** `docs/03-spec/specs/openapi.json` версия 1.0

## Общие правила

- Деньги: целые копейки, суффикс `_kopecks`.
- Даты: `YYYY-MM-DD`.
- Часовой пояс офиса: `Europe/Moscow`.
- Тела запросов и ответов: JSON в кодировке UTF-8.
- Ошибка с текстом: `{"detail": "<текст>"}`.
- Ошибка валидации тела: `detail` со списком объектов валидации.

Формат объекта валидации: `type` (строка), `loc` (список строк),
`msg` (строка), `input` (любое значение). Поле `ctx` есть только
у собственных валидаторов и на форму ответа не влияет.

```
{"detail": [ { "type": "missing", "loc": ["body", "email"], "msg": "Field required", "input": null } ]}
```

## Эндпоинты

### GET /api/health

- Роль: без авторизации.
- Ответ 200: `HealthResponse`.
- 503: `{"detail": "Database unavailable"}`.

```
HealthResponse {
  status: str,
  database: str
}
```

### POST /api/auth/login

- Роль: без авторизации.
- Тело: `LoginRequest { email: str, password: str }`.
  Email обрезается и приводится к нижнему регистру.
- Ответ 200: `TokenResponse`.
- 401: `{"detail": "Invalid email or password"}` с заголовком
  `WWW-Authenticate: Bearer`. Неактивный аккаунт даёт тот же 401.
- 422: отсутствует почта или пароль (список объектов валидации).

```
TokenResponse {
  access_token: str,
  token_type: "bearer"
}
```

### GET /api/me

- Роль: любой авторизованный.
- Ответ 200: `MeResponse`.

```
MeResponse {
  id: int,
  email: str,
  full_name: str,
  role: "employee"|"procurement"|"admin",
  department: { id: int, name: str } | null,
  daily_limit_kopecks: int | null,
  is_active: bool
}
```

### GET /api/admin/departments

- Роль: admin.
- Ответ 200: список `DepartmentOut { id: int, name: str }`.

### POST /api/admin/departments

- Роль: admin.
- Тело: `DepartmentCreate { name: str }` (1..255 символов).
- Ответ 201: `DepartmentOut { id: int, name: str }`.
- 422: пустое или слишком длинное имя (список объектов валидации).

### PATCH /api/admin/departments/{department_id}

- Роль: admin.
- Тело: `DepartmentUpdate { name: str }`.
- Ответ 200: `DepartmentOut`.
- 404: `{"detail": "Department not found"}`.
- 422: пустое или слишком длинное имя (список объектов валидации).

### GET /api/admin/users

- Роль: admin.
- Ответ 200: список `UserOut` с теми же полями, что `MeResponse`.

### POST /api/admin/users

- Роль: admin.
- Тело: `UserCreate`.
- Ответ 201: `UserOut`.
- 404: `{"detail": "Department not found"}` при отсутствии отдела.
- 409: `{"detail": "User with this email already exists"}`.
- 422: нет обязательного поля или нарушено ограничение
  (список объектов валидации).

```
UserCreate {
  email: str (3..320),
  password: str (1..128),
  full_name: str (1..255),
  role: "employee"|"procurement"|"admin",
  department_id: int | null = null,
  daily_limit_kopecks: int | null >= 0 = null,
  is_active: bool = true
}
```

Email обрезается и приводится к нижнему регистру.

### PATCH /api/admin/users/{user_id}

- Роль: admin.
- Тело: `UserUpdate`.
- Ответ 200: `UserOut`.
- 404: `{"detail": "User not found"}`.
- 422: нарушено ограничение поля (список объектов валидации).

```
UserUpdate {
  password: str | null (1..128),
  full_name: str | null (1..255),
  role: "employee"|"procurement"|"admin" | null,
  department_id: int | null,
  daily_limit_kopecks: int | null >= 0,
  is_active: bool | null
}
```

Каждое поле опционально, `null` сохраняет текущее значение.

### GET /api/admin/settings

- Роль: admin.
- Ответ 200: `SettingsOut`.
- Значения по умолчанию: "16:00", "Europe/Moscow", "Москва", null, 2.

```
SettingsOut {
  cutoff_time: str,
  timezone: str,
  mealty_city: str,
  daily_limit_kopecks: int | null,
  catalog_sync_per_day: int
}
```

### PUT /api/admin/settings

- Роль: admin.
- Тело: `SettingsUpdate`.
- Ответ 200: `SettingsOut`.
- 422: неверный `cutoff_time`, неизвестный `timezone`,
  пустой `mealty_city`, отрицательное `daily_limit_kopecks`
  или `catalog_sync_per_day` вне 0..100 (список объектов валидации).
  Значение 0 запрещает ручную синхронизацию.

```
SettingsUpdate {
  cutoff_time: str ("HH:MM" 00..23:00..59),
  timezone: str (1..64, существующий IANA),
  mealty_city: str (1..128),
  daily_limit_kopecks: int | null >= 0,
  catalog_sync_per_day: int (0..100)
}
```

Полная замена настроек, атомарная.

### GET /api/catalog

- Роль: любой авторизованный.
- Query: `category: str | null = null`, `q: str | null = null`,
  `available_only: bool = true`.
  `q` ищет по имени блюда без учёта регистра.
- Ответ 200: список `DishOut`.
  Пустой результат возвращает пустой массив, а не 404.

```
DishOut {
  id: int,
  source: str,
  external_id: str,
  seller_product_id: str | null,
  name: str,
  subtitle: str,
  description: str | null,
  category: str,
  price_kopecks: int,
  old_price_kopecks: int | null,
  weight_g: int | null,
  proteins: float | null,
  fats: float | null,
  carbs: float | null,
  calories: float | null,
  image_url: str | null,
  available: bool
}
```

### POST /api/catalog/sync

- Роль: procurement, admin.
- Тело: отсутствует.
- Ответ 200: `CatalogSyncOut`.
- 429: `{"detail": "Sync quota exceeded"}`.
- 502: текст ошибки Mealty в `detail`.

```
CatalogSyncOut {
  upserted: int,
  unavailable: int,
  recorded_at: datetime
}
```

### GET /api/orders/{delivery_date}

- Роль: procurement, admin.
- Параметр пути: `delivery_date` (`YYYY-MM-DD`).
- Ответ 200: `OrderSummary`.
  Пока строки заказа нет, статус `collecting`, фактические суммы null,
  запись в базу не происходит.

```
OrderSummary {
  delivery_date: date,
  status: "collecting"|"locked"|"exported"|"placed",
  totals: OrderTotals,
  items: list[OrderItemOut],
  by_employee: list[EmployeeRowOut]
}
```

```
OrderTotals {
  planned_kopecks: int,
  actual_kopecks: int | null,
  delta_kopecks: int | null,
  unavailable_count: int
}
```

```
OrderItemOut {
  dish_id: int,
  external_id: str,
  name: str,
  qty: int,
  unit_price_kopecks: int,
  line_total_kopecks: int
}
```

```
EmployeeRowOut {
  user_id: int,
  full_name: str,
  department_id: int | null,
  department_name: str | null,
  actual_total_kopecks: int | null,
  unavailable_count: int
}
```

### POST /api/orders/{delivery_date}/cutoff

- Роль: procurement, admin.
- Ответ 200: `CutoffOut`.
  `plans_closed` и `items_unavailable` считают изменения этого вызова.
  Уже закрытый день возвращает 200 с `already_closed: true`.
- 400: `{"detail": "Empty day"}` при отсутствии позиций.

```
CutoffOut {
  delivery_date: date,
  status: "collecting"|"locked"|"exported"|"placed",
  already_closed: bool,
  sync: "ok"|"skipped",
  plans_closed: int,
  items_unavailable: int
}
```

### POST /api/orders/{delivery_date}/place

- Роль: procurement, admin.
- Ответ 200: `PlaceOut`.
  Идемпотентно: первое `placed_at` сохраняется.
- 403: `{"detail": "день ещё собирается"}` пока день собирается.

```
PlaceOut {
  delivery_date: date,
  status: "collecting"|"locked"|"exported"|"placed",
  placed_at: datetime,
  placed_by_user_id: int,
  already_placed: bool
}
```

### GET /api/orders/{delivery_date}/export.csv

- Роль: procurement, admin.
- Ответ: файл, заголовок `Content-Disposition: attachment`,
  имя `corplunch-<YYYY-MM-DD>.csv`, media type
  `text/csv; charset=utf-8`, кодировка `utf-8-sig` с BOM.
- 403: `{"detail": "день ещё собирается"}`.
- Колонки описаны в `docs/03-spec/specs/export-file.md` версия 1.0.

### GET /api/orders/{delivery_date}/export.xlsx

- Роль: procurement, admin.
- Ответ: файл, заголовок `Content-Disposition: attachment`,
  имя `corplunch-<YYYY-MM-DD>.xlsx`, media type
  `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`,
  листы `Блюда` и `По сотрудникам`.
- 403: `{"detail": "день ещё собирается"}`.
- Колонки описаны в `docs/03-spec/specs/export-file.md` версия 1.0.

### GET /api/plans/{delivery_date}

- Роль: любой авторизованный.
- Query: `user_id: int | null = null`.
- Ответ 200: `PlanOut`.
  При отсутствии плана возвращается пустой черновик: `id` null,
  `items` пуст, `planned_total_kopecks` 0, `actual_total_kopecks` null.
  Запись в базу не происходит.
- 403: `{"detail": "Forbidden"}`, когда сотрудник передал чужой `user_id`.
- 404: `{"detail": "User not found"}`, когда закупка или админ передал
  неизвестный `user_id`.
- `editable` - единственный источник правды о блокировке.

```
PlanOut {
  id: int | null,
  user_id: int,
  delivery_date: date,
  status: "draft"|"locked"|"priced"|"included_in_order",
  editable: bool,
  planned_total_kopecks: int,
  actual_total_kopecks: int | null,
  items: list[PlanItemOut]
}
```

```
PlanItemOut {
  dish_id: int,
  name: str,
  qty: int,
  planned_price_kopecks: int,
  actual_price_kopecks: int | null,
  unavailable: bool
}
```

### PUT /api/plans/{delivery_date}

- Роль: employee, только свой план.
- Тело: `PlanReplace { items: list[{ dish_id: int, qty: int >= 1 }] }`.
  Повтор `dish_id` запрещён. Тело полностью заменяет план.
  Цена копируется из каталога в `planned_price_kopecks`.
- Ответ 200: `PlanOut`.
- 403: `{"detail": "Forbidden"}` при неверной роли или чужом плане.
- 403: `{"detail": "Cutoff passed"}` после дедлайна.
- 409: блюдо отсутствует или недоступно.
- 422: `qty` < 1 или повтор `dish_id` (список объектов валидации).
- 422: `{"detail": "Daily limit exceeded"}` при превышении лимита.

### GET /api/stats/summary

- Роль: procurement, admin.
- Query: `from: date` (обязательно), `to: date` (обязательно),
  `department_id: int | null = null`.
- Ответ 200: `StatsSummary`.
- 422: `{"detail": "from is later than to"}` при `from` > `to`.
  Неизвестный `department_id` даёт 200 с нулями и пустыми списками.

```
StatsSummary {
  from: date,
  to: date,
  total_planned_kopecks: int,
  total_actual_kopecks: int,
  delta_kopecks: int,
  unavailable_count: int,
  by_department: list[DepartmentRow],
  by_employee: list[EmployeeRow],
  top_dishes: list[TopDish],
  price_changes: list[PriceChange]
}
```

```
DepartmentRow {
  department_id: int,
  name: str,
  actual_kopecks: int,
  order_count: int
}
```

```
EmployeeRow {
  user_id: int,
  full_name: str,
  actual_kopecks: int,
  order_count: int
}
```

```
TopDish {
  dish_id: int,
  name: str,
  qty: int,
  actual_kopecks: int
}
```

```
PriceChange {
  dish_id: int,
  name: str,
  planned_price_kopecks: int,
  actual_price_kopecks: int
}
```

## Формат ошибок

- 401: отсутствует или неверный токен, аккаунт неактивен.
- 403: недостаточно прав или дедлайн прошёл.
- 404: ресурс не найден.
- 409: конфликт (email, блюдо).
- 422: ошибка валидации тела даёт `detail` со списком объектов,
  отказ с текстом даёт `detail` со строкой.
- 429: превышена квота синхронизации.
- 502: ошибка внешнего провайдера.
- 503: база данных недоступна.
