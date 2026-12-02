# Матрица ответственности набора

## Ответственные за связи

| связь | идентификатор | поставщик | ответственный |
| --- | --- | --- | --- | --- |
| 1 | `backend:jwt -> web:api-client` | backend | Бондарь |
| 2 | `db:schema -> backend` | db (схема PostgreSQL) | Бондарь |
| 3 | `mealty:catalog:html -> backend:providers` | mealty.ru | Бондарь |
| 4 | `backend:export-file -> закупки` | backend | Бондарь |
| 5 | `backend:api -> web:api-client` | backend | Бондарь |

## Ответственные за разделы набора

| файл набора | ответственный | что в разделе |
| --- | --- | --- |
| `docs/00-profile.md` | Бондарь | профиль и общий эскиз |
| `docs/02-general-sketch.md` | Бондарь | общий эскиз |
| `docs/03-sketch-components/ek-backend.md` | Бондарь | эскиз backend |
| `docs/03-sketch-components/ek-web.md` | Шишков | эскиз web |
| `docs/04-spec/spec.md` | Бондарь | спецификация связей |
| `docs/04-spec/specs/api.md` | Бондарь | ТМ Backend |
| `docs/04-spec/specs/jwt.md` | Бондарь | ТМ Backend |
| `docs/04-spec/specs/db-schema.md` | Бондарь | ТМ Backend |
| `docs/04-spec/specs/mealty-catalog.md` | Пягай | ТМ Тех-писателей |
| `docs/04-spec/specs/export-file.md` | Пягай | ТМ Тех-писателей |
| `docs/04-spec/specs/openapi.json` | Бондарь | ТМ Backend |
| `docs/05-managment/registry-changes.md` | Бондарь | управляющие файлы |
| `docs/05-managment/responsibility-matrix.md` | Бондарь | управляющие файлы |

## Роли проекта

- ПМ - Бондарь
- ТМ Backend - Бондарь
- ТМ Frontend - Шишков
- ТМ QA - Шишков
- ТМ Тех-писатели - Пягай
