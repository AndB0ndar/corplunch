# Спецификация интерфейса: выгрузка заказа

**Версия:** 1.0
**Связь набора:** `backend:export-file` -> `закупки`

Пути:
- GET /orders/{delivery_date}/export.csv
- GET /orders/{delivery_date}/export.xlsx

Требует роль procurement. Дата в формате YYYY-MM-DD.

Ответ (оба формата):
- Content-Type: text/csv; charset=utf-8 (csv)
  или application/vnd.openxmlformats-officedocument.spreadsheetml.sheet (xlsx)
- Content-Disposition: attachment; filename="corplunch-YYYY-MM-DD.ext"
- Кодировка: utf-8-sig (BOM) для CSV

CSV:
- Разделитель: запятая (стандарт csv.DictWriter)
- Колонки: external_id, name, qty, unit_price_kopecks,
  line_total_kopecks
- Одна строка = одна агрегированная позиция по блюду
- Числа без кавычек, целые копейки

XLSX:
- Лист 1: "Блюда" (те же 5 колонок)
- Лист 2: "По сотрудникам"
  (user_id, full_name, department_id, department_name,
   actual_total_kopecks, unavailable_count)
- Настоящий OOXML (openpyxl)

Деньги: целые копейки, без деления на 100.

Ошибка: collecting -> 403 с detail = DAY_STILL_COLLECTING_DETAIL.
Выгрузка только после locked.

Дата поставки: в имени файла и в summary, формат YYYY-MM-DD.
