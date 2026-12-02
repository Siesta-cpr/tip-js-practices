import assert from 'node:assert/strict';
import test from 'node:test';
import { createPool } from '../../src/db.js';
import { createPostgresStore } from '../../src/store.js';

test('CRUD работает на отдельной учебной базе PostgreSQL', async () => {
  const connectionString = process.env.DATABASE_URL?.trim();
  assert.ok(connectionString, 'Для test:db требуется локальный DATABASE_URL.');

  const pool = createPool(connectionString);
  const store = createPostgresStore(pool);
  try {
    assert.equal(await store.ping(), true);
    await store.reset();
    assert.equal((await store.listTasks()).length, 12);

    const created = await store.createTask({
      title: 'Проверка качества',
      priority: 'high',
      categoryId: 2,
    });
    assert.ok(created.id > 34);
    assert.deepEqual(await store.getTask(created.id), created);

    const updated = await store.updateTask(created.id, { completed: true });
    assert.equal(updated.completed, true);
    assert.equal(await store.deleteTask(created.id), true);
    assert.equal(await store.getTask(created.id), null);
  } finally {
    try {
      await store.reset();
    } finally {
      await pool.end();
    }
  }
});

import { createApp } from '../../src/app.js';
import { request, startServer } from '../support/http.js';

test('HTTP POST → PATCH → DELETE проверяется SELECT в PostgreSQL', async () => {
  const pool = createPool(process.env.DATABASE_URL);
  const store = createPostgresStore(pool);
  let running;
  try {
    await store.reset();
    running = await startServer(createApp({ store }));
    const created = await request(running.origin, '/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'КР5 вариант 5', priority: 'high', categoryId: 2 }),
    });
    assert.equal(created.response.status, 201);
    const id = created.body.data.id;
    const select = () => pool.query('SELECT title, completed FROM public.tasks WHERE id=$1', [id]);
    assert.deepEqual((await select()).rows, [{ title: 'КР5 вариант 5', completed: false }]);
    const updated = await request(running.origin, `/api/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(updated.response.status, 200);
    assert.equal((await select()).rows[0].completed, true);
    const deleted = await request(running.origin, `/api/tasks/${id}`, { method: 'DELETE' });
    assert.equal(deleted.response.status, 204);
    assert.equal((await select()).rowCount, 0);
  } finally {
    try {
      if (running) {
        await running.close();
      }
      await store.reset();
    } finally {
      await pool.end();
    }
  }
});
