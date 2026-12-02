import { readFile } from 'node:fs/promises';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  throw new Error('Для подготовки базы требуется DATABASE_URL.');
}

const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 5000 });

try {
  const schema = await readFile(new URL('../sql/01_schema.sql', import.meta.url), 'utf8');
  const seed = await readFile(new URL('../sql/02_seed.sql', import.meta.url), 'utf8');
  const {
    rows: [state],
  } = await pool.query(
    "SELECT to_regclass('public.tasks') AS tasks, to_regclass('public.categories') AS categories",
  );
  if (state.tasks && state.categories) {
    await pool.query('SELECT id,title,completed,priority,category_id FROM public.tasks LIMIT 0');
    await pool.query('SELECT id,name FROM public.categories LIMIT 0');
    console.log('Схема PostgreSQL уже подготовлена; данные сохранены.');
  } else {
    await pool.query('BEGIN');
    try {
      await pool.query(schema);
      await pool.query(seed);
      await pool.query('COMMIT');
    } catch (error) {
      await pool.query('ROLLBACK');
      throw error;
    }
    console.log('Схема и исходные данные PostgreSQL подготовлены.');
  }
} finally {
  await pool.end();
}
