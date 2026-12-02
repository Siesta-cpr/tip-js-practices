# Практическая работа № 14

Осенний Илья, ЭФБО-13-25, вариант 5. Среда: macOS, Node.js 24.21.0, Docker Engine 29.10.1, Compose 5.8.1.

## Результат

Версия 1.0.0: Express API с постоянным хранилищем PostgreSQL 17, Docker Compose, проверками здоровья, структурированными логами и корректным завершением.

## Запуск

```bash
cp .env.example .env
```

Задать свой POSTGRES_PASSWORD в .env. Не публиковать этот файл.

```bash
docker compose up --build -d
docker compose ps
npm ci
npm run smoke
```

Для запуска без Docker требуется Node.js 24 и PostgreSQL 17: задать DATABASE_URL в .env, выполнить `npm run db:prepare`, затем `npm start`.

## Конфигурация

API_HOST (127.0.0.1), API_PORT (5505), DATABASE_URL (обязателен вне Compose), ENABLE_DEBUG_RESET (false), NODE_ENV (development), LOG_LEVEL (info), RELEASE_VERSION (0.0.0-local), SLOW_REQUEST_MS (1000). Для Compose: POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD. В production debug reset запрещён.

## Проверки

`npm run quality`: форматирование, ESLint, запрет отключённых тестов, 57 unit/HTTP-тестов. Покрытие: строки 95.43%, функции 89.86%, ветви 91.48%.

`npm run release:check`: quality, подготовка отдельной тестовой БД, DB-тесты и проверка документов. DATABASE_URL должен указывать на отдельную учебную базу: тесты сбрасывают её данные.

`npm run smoke`: проверка уже работающего экземпляра. `SMOKE_BASE_URL` задаёт адрес, по умолчанию http://127.0.0.1:5505.

## Наблюдаемость

- GET /health/live: 200 без PostgreSQL.
- GET /health/ready: 200 при доступной БД, 503 при отказе.
- GET /api/health: status, uptime и memory.
- X-Request-Id возвращается клиенту и записывается в журнал.
- Уровни debug/info/warn/error; password, authorization, cookie, connectionString скрываются рекурсивно.
- SIGINT/SIGTERM: закрытие HTTP, pool и итоговый лог, предел 10 секунд.

## Вариант 5

Запросы с durationMs >= SLOW_REQUEST_MS создают отдельное событие slow_request уровня warn. Тест проверяет границу порога и быстрый запрос. Порог задаётся конфигурацией.

## Проверка контейнеров

Smoke-проверка проходит. Задача сохраняется после restart API. При остановке db liveness возвращает 200, readiness 503; после запуска db readiness восстанавливается. Вывод: ../control-05/results/container-checks.txt.

## Релиз и ограничения

Workflow: [Quality](https://github.com/Siesta-cpr/tip-js-practices/actions/workflows/quality.yml). История релизных коммитов: [GitHub](https://github.com/Siesta-cpr/tip-js-practices/commits/main/practice-14). Тег: v1.0.0.

Команды эксплуатации: docs/OPERATIONS.md. Сценарий защиты: docs/DEMO.md. Фактические результаты КР5: ../control-05/results.

Сервис учебный: нет аутентификации, TLS, нагрузочного тестирования и автоматического восстановления резервных копий. Реальные пароли не включены в репозиторий.
