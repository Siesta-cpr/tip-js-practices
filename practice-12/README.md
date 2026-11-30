# ПР12 Хранилище PostgreSQL

Автор: Осенний Илья. Группа: ЭФБО-13-25. Вариант: 5.

Для КР4 реализованы `query-builders.js` и `store.js`. Сборщики используют только фиксированные имена колонок, значения передаются отдельно в `$1`, `$2` и далее. Строки поиска экранируются для буквального ILIKE. Методы хранилища выполняют асинхронные запросы через пул pg. Reset использует один client и транзакцию с ROLLBACK при ошибке, release в finally.

Окружение: macOS, Node.js v24.21.0, npm 11.19.0, PostgreSQL 17.12, Express 5.1.0, pg 8.23.0.

```bash
npm ci
sh ../control-04/start-db.sh
DATABASE_URL=postgresql://ilaosen@127.0.0.1:5544/kr4_tasks npm test
DATABASE_URL=postgresql://ilaosen@127.0.0.1:5544/kr4_tasks npm run check:db
DATABASE_URL=postgresql://ilaosen@127.0.0.1:5544/kr4_tasks npm start
node examples/query-debug.js
```

Для другого пользователя настроить DATABASE_URL по `.env.example`. Без DATABASE_URL тесты реальной БД пропускаются; зафиксированный результат получен с переменной окружения и без пропусков. Используется только учебная база: тесты выполняют reset.

Результаты: 27 тестов из 27, ошибок 0, пропусков 0. Два интеграционных теста проверяют CRUD и сохранение updated completed после закрытия пула и подключения заново. Перед и после сценария выполняется reset фикстур.

`buildListTasksQuery({ completed: false })` возвращает `WHERE completed = $1`, values `[false]`. Результаты и снимки находятся в `../control-04/`. Полный ручной протокол React и отдельный индивидуальный CRUD-сценарий ПР12 в рамках КР4 не выполнялись.
