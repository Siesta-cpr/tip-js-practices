# Эксплуатация

Из `practice-14`: скопировать `.env.example` в `.env`, задать свой POSTGRES_PASSWORD. Затем `docker compose up --build -d`.

Проверка: `docker compose ps`, `curl -fsS http://127.0.0.1:5505/health/ready`, `docker compose logs --tail=50 api`.

Остановка: `docker compose down`. Named volume сохраняется.

Резервирование: `docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > backup.sql`.
Восстановление только в выбранную учебную базу: `docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < backup.sql`.

| Симптом            | Проверка                               | Действие                                                    |
| ------------------ | -------------------------------------- | ----------------------------------------------------------- |
| Порт занят         | `docker compose ps`, `lsof -i :5505`   | Выбрать свободный API_PORT в .env                           |
| Readiness 503      | `docker compose ps db`                 | Запустить db и дождаться healthy                            |
| API не запускается | `docker compose logs --tail=30 api`    | Исправить конфигурацию и пересоздать api                    |
| Нет старых задач   | Проверить имя Compose-проекта и volume | Подключить исходный volume или восстановить резервную копию |

Ограничения: учебный сервис без аутентификации, TLS и автоматической ротации журналов. DB-тесты сбрасывают отдельную тестовую базу; рабочую базу для них использовать нельзя.
