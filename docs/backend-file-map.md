# Карта бэкенда (`BondBank/`)

## BondBank_WebApi

| Область | Путь | Назначение |
|---------|------|------------|
| Точка входа | `Program.cs` | DI, middleware, Keycloak, Swagger, фоновые службы |
| Контроллеры | `Controllers/Bonds/BondsController.cs` | `api/bonds/*` |
| | `Controllers/BondsPage/BondsInfoController.cs` | Сводка для страницы каталога |
| | `Controllers/BondHistories/BondHistoriesController.cs` | История цен |
| | `Controllers/ForecastPage/ForecastInfoController.cs` | Прогнозы |
| | `Controllers/CurrencyRates/CurrencyRatesController.cs` | Курсы |
| | `Controllers/Portfolios/PortfoliosController.cs` | Портфели |
| | `Controllers/Users/UsersController.cs` | Пользователи, filter |
| | `Controllers/Passports/`, `Snils/` | Персональные данные |
| | `Controllers/News/NewsController.cs` | Новости |
| | `Controllers/MainPage/MainPageInfoController.cs` | Статистика главной |
| | `Controllers/WorkingWithFiles/ExportImportFilesController.cs` | Импорт/экспорт |
| | `Controllers/HealthController.cs` | Health check |
| | `Controllers/KeycloakAdmin/` | Админ Keycloak |
| Сервисы | `Controllers/*/*ControllerService.cs` | Логика контроллеров |
| | `Services/BackgroundServices/` | Парсеры, курсы, история |
| | `Services/DataContext/ApplicationContext.cs` | EF Core |
| | `Services/Keycloak/` | Синхронизация пользователей, claims |
| Модели | `Models/DataBase/` | Сущности БД |
| | `Models/DTOs/` | Контракты API |
| Валидация | `HelperMethods/Validators/` | Bond, User, Portfolio, … |
| Миграции | `Migrations/` | PostgreSQL |

## Shared

- `Config/` — загрузка настроек
- `Connection/` — мониторинг подключений
- `BotHelpers/` — Telegram
- `WorkingWithFiles/` — CSV/JSON
- `Models/`, `Services/` — общие типы и helpers

## Парсеры (отдельные консольные проекты)

- `LjubljanaStockExchangeParser/`
- `WeinerBoerseParser/`
- `SixGroupParser/`
- `MoscowExchangeParser/`

## Боты

- `TelegramBot/`
- `VKBot/`

## База данных

PostgreSQL, схема через EF migrations. Основные сущности: пользователи, портфели, облигации по биржам (отдельные таблицы), `CurrencyRates`, история, новости.

## Запуск API

```bash
cd BondBank/BondBank_WebApi
dotnet run
```

Swagger обычно на порту из `launchSettings.json` (часто `https://localhost:7240/swagger`).