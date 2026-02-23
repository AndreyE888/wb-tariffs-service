# WB Tariffs Service

Получает тарифы WB и сохраняет в Google таблицы.

## Запуск
```bash
docker compose up --build
```
Настройка
Скопируйте example.env в .env

Вставьте свои ключи:

WB_API_KEY - токен от Wildberries (выдают на hh)

GOOGLE_SHEETS_CREDENTIALS - json сервисного аккаунта Google

GOOGLE_SHEET_IDS - ID таблиц через запятую

Как работает
Каждый час забирает данные из API WB (/api/v1/tariffs/box)

Сохраняет в PostgreSQL (обновление за текущий день)

Выгружает в Google Sheets (лист stocks_coefs)

Данные сортируются по коэффициенту

Проверка
```bash
docker logs app
```
В логах должно быть: ✅ Service started

Команды
```bash
docker compose up -d postgres - только БД
```
```bash
npm run knex:dev migrate latest - миграции
```
```bash
docker compose down - остановить
```

Файлы
.env - ваши ключи (не в git)

example.env - пример для заполнения (в git)

src/ - код приложения

compose.yaml - настройки Docker