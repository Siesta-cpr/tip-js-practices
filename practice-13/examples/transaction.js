import assert from 'node:assert/strict';
import { createPool } from '../src/db.js';
const pool = createPool(process.env.DATABASE_URL);
const client = await pool.connect();
try {
  const before = (await client.query('SELECT title FROM public.tasks WHERE id=4')).rows[0].title;
  await client.query('BEGIN');
  console.log('BEGIN');
  try {
    await client.query('UPDATE public.tasks SET title=$1 WHERE id=4', ['Транзакция варианта 5']);
    console.log('UPDATE 1: первая операция выполнена внутри транзакции');
    await client.query('UPDATE public.tasks SET priority=$1 WHERE id=4', ['invalid']);
    await client.query('COMMIT');
    assert.fail('Ожидалось нарушение CHECK');
  } catch (error) {
    await client.query('ROLLBACK');
    console.log(`ERROR SQLSTATE ${error.code}; ROLLBACK`);
    assert.equal(error.code, '23514');
  }
  const after = (await client.query('SELECT title FROM public.tasks WHERE id=4')).rows[0].title;
  assert.equal(after, before);
  console.log('До: ' + before);
  console.log('После: ' + after);
  console.log('PASS: первая операция полностью отменена');
} finally {
  client.release();
  await pool.end();
}
