# Контрольная работа № 5

Осенний Илья, ЭФБО-13-25, вариант 5.

Отчёт: [КР5_ЭФБО-13-25_ОсеннийИ.docx](./КР5_ЭФБО-13-25_ОсеннийИ.docx).

## Проверки

1. `practice-13/examples/transaction.js`: UPDATE, намеренное нарушение CHECK во второй операции, ROLLBACK и сравнение исходного значения.
2. `practice-13/tests/database/postgres.test.js`: настоящий HTTP POST/PATCH/DELETE и прямой SELECT из PostgreSQL. Отдельно проверяется CRUD store.
3. `practice-14/compose.yaml`: API и PostgreSQL работают в отдельных healthy-контейнерах. Данные находятся в named volume.
4. `/api/health`: status ok, uptime и memory; requestId ответа совпадает с записью JSON-журнала контейнера.

В `results/` сохранены фактические выводы. В `screenshots/` находятся снимки локальной страницы журнала, которая запускает команды и показывает их stdout. Это не снимки нативного терминала. Запись healthcheck отфильтрована по requestId и отформатирована для чтения, значения сохранены.

## Повторный запуск

Сначала запустить Docker Desktop. Из practice-14 выполнить `docker compose up --build -d`, предварительно заполнив .env по .env.example.

Для заданий 1–2 нужна отдельная PostgreSQL-база. Тесты сбрасывают её данные. При текущей локальной настройке база kr5_test находится в контейнере kr5-test-db на порту 5545; запуск: `docker start kr5-test-db`.

Из корня репозитория:

```bash
node control-05/check.mjs 1
node control-05/check.mjs 2
node control-05/check.mjs 3
node control-05/check.mjs 4
node control-05/viewer.mjs
```

Страница результатов: http://127.0.0.1:5595. Для другой тестовой базы задать KR5_TEST_DATABASE_URL. На Mac CLI Docker должен быть доступен в `/Applications/Docker.app/Contents/Resources/bin`.

Quality gate: ПР13 42 теста, ПР14 57 тестов. Реальная БД: по 2 теста. Проверки пройдены локально. Автоматический workflow: [Quality](https://github.com/Siesta-cpr/tip-js-practices/actions/workflows/quality.yml).

Дополнительно подтверждены сохранение задачи после restart API и восстановление readiness после остановки/старта БД: results/container-checks.txt.
