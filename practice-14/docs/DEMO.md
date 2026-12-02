# Демонстрация

1. 0–1 минута: `docker compose up --build -d`, затем `docker compose ps`, оба сервиса работают.
2. 1–2: `npm run smoke`, liveness, readiness и список задач доступны.
3. 2–4: создать задачу POST /api/tasks, изменить PATCH, прочитать GET, удалить DELETE.
4. 4–5: создать задачу, выполнить `docker compose restart api`, повторить GET, запись сохраняется.
5. 5–6: запросить /api/health и показать JSON-журнал с requestId.
6. 6–7: показать `npm run quality` и тест варианта 5 в tests/unit/logger.test.js.
7. 7–8: показать workflow Quality в GitHub Actions.

Запасной сценарий: результаты и скриншоты контрольной находятся в ../control-05. Их можно повторить через `node control-05/check.mjs 1` из корня репозитория. Сборку образа выполнить до защиты.
