# Карта файлов фронтенда (`client/`)

Организация по **Feature-Sliced Design**. Ниже — актуальная структура и назначение слоёв.

## Корень

- `package.json` — скрипты `dev`, `build`, `preview`
- `vite.config.ts`, `tsconfig.json`, `index.html`
- `public/silent-check-sso.html` — Keycloak silent check
- `КАРТА_ФАЙЛОВ.md` — краткая копия этой карты для работы в IDE

## Точка входа

| Файл | Назначение |
|------|------------|
| `src/index.tsx` | Монтирование, Keycloak, глобальные стили |
| `src/index.module.css` | Токены темы (`--background`, `--accent`, light/dark) |
| `src/app/App.tsx` | Провайдеры, layout |
| `src/app/router.tsx` | Маршруты |
| `src/app/route-guards.tsx` | Auth и admin |

## Страницы `src/pages/`

| Папка | Описание |
|-------|----------|
| `mainPage/` | Статистика с API, showcase |
| `bondsPage/` | Каталог: хуки данных/поиска/истории, `BondsTableSection`, модалка, `model/sortOptions.ts` |
| `forecastsPage/` | Прогнозы SSA, фильтры, карточки |
| `portfolios/ui/` | Портфели, графики, модалки |
| `profilePage/` | Профиль и документы |
| `adminPage/` | Пользователи + новости |
| `newsPage/` | Лента новостей |
| `aboutUsPage/` | О проекте |
| `errorPages/` | 400 / 404 / 500 |

## Entities `src/entities/`

- **bond** — `bondsApi`, `bondHistoriesApi`, мапперы, типы бирж
- **currency** — курсы валют
- **news** — CRUD новостей
- **portfolio** — портфели и история
- **user** — профиль, админ-список, паспорт/СНИЛС

## Features / Widgets

- `features/bond/import-export` — CSV импорт/экспорт (админ)
- `features/portfolio/create`, `view-bond`
- `widgets/site-header`, `site-footer`, `breadcrumbs`, `portfolio-charts`, `server-health-check`

## Shared UI (важно для фильтров и таблиц)

| Компонент | Путь |
|-----------|------|
| Поповеры фильтров | `shared/ui/filter-popover/FilterPopover.tsx` — `FilterPopover`, `FilterListPanel`, `FilterRadioPanel`, `FiltersCard`, `FilterToolbar` |
| Панель поиска | `shared/ui/search-filters/SearchFilters.tsx` — биржа и сортировка в поповерах, ISIN, сброс |
| Опции бирж | `entities/bond/model/exchange-filter-options.ts` — единый список для всех страниц |
| Фильтр по бирже/ISIN | `shared/lib/filters/matchesExchangeAndIsin.ts` |
| Дата/время | `shared/lib/format/formatDateTime.ts` |
| Долгая загрузка | `shared/hooks/useSlowLoadWarning.ts`, `shared/ui/load-warning-toasts/LoadWarningToasts.tsx` |
| Нужен вход | `shared/ui/auth-required/AuthRequiredState.tsx` |
| Таблица | `shared/ui/data-table/DataTable.tsx` — стиль app-table, zebra, sticky header |
| Прочее | pagination, spinner, charts, currency-selector, error-card |

## Инфраструктура

- `shared/api/client.ts` — Axios + Bearer
- `shared/auth/AuthContext.tsx`
- `shared/theme/ThemeContext.tsx`
- `shared/currency/CurrencyContext.tsx`
- `shared/lib/routing/useUrlQuery.ts`

## Проверка

```bash
cd client
npm run build
npx tsc --noEmit
```