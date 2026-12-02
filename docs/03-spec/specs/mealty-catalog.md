# Спецификация интерфейса: витрина Mealty

**Версия:** 1.0
**Связь набора:** `mealty:catalog:html` -> `backend:providers`

Запрос:
- URL: https://www.mealty.ru/
- Метод: GET
- User-Agent: "CorpLunch/0.1 (course project; contact: corplunch@kis.local)"
- Cookie: city_id=1 (Москва) или city_id=2 (Санкт-Петербург)
- Таймаут: 20 секунд
- follow_redirects=False
- Повтор: ровно один при сетевом сбое или HTTP 5xx; 4xx без повтора

Селекторы разбора (таблица):

Селектор | Поле | Тип
---|---|---
.catalog-item (без .hidden) | карточка | -
item[data-product_id] | external_id | str
item[data-seller-product_id] | seller_product_id | str | None
.meal-card__name | name | str
.meal-card__name-note | subtitle | str
.meal-card__price[data-price] | price_kopecks (data-price) | int (round*100)
.meal-card__price-old | old_price_kopecks | int | None
.meal-card__weight | weight_g | int | None
.meal-card__description | description | str | None
.meal-card__proteins и др. | proteins/fats/carbs/calories | float | None
parent[id] | category | str (якорь секции)

Цена: текст или атрибут data-price в рублях; _to_kopecks делает round(x * 100).

Идентичность: пара (source, external_id). source по умолчанию "mealty".

Правила:
- Скрытые .catalog-item.hidden пропускаются.
- Дубли по external_id схлопываются; приоритет non-novelty.
- КБЖУ и описание читаются внутри видимой карточки.
- Запрещено: корзина, /ajax.php, /cabinet, /purchase, вход в Mealty.
- Только публичная витрина.
- Тесты на фикстуре backend/tests/fixtures/mealty_catalog.html.
- Запросы к mealty.ru в CI запрещены.

Категории: из id ближайшего родителя. Список не фиксирован в коде.
