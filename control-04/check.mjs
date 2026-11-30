import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const exec = promisify(execFile);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const dbUrl = process.env.KR4_DATABASE_URL ?? 'postgresql://ilaosen@127.0.0.1:5544/kr4_tasks';
export const sql = "SELECT id, title, completed, priority, created_at FROM public.tasks WHERE completed = false AND priority = 'high' ORDER BY created_at, id;";
export const cases = {
  1: { title: 'PATCH задачи через сервер ПР10', command: 'curl -i -X PATCH http://127.0.0.1:5505/api/tasks/4 -H "Content-Type: application/json" -d \'{"completed":true}\'', run: async () => (await exec('curl', ['-sS','-i','-X','PATCH','http://127.0.0.1:5505/api/tasks/4','-H','Content-Type: application/json','-d','{"completed":true}'])).stdout },
  2: { title: 'SQL выборка в PostgreSQL', command: `psql -h 127.0.0.1 -p 5544 -d kr4_tasks\n${sql}`, run: async () => (await exec(process.env.PSQL ?? '/opt/homebrew/opt/postgresql@17/bin/psql', ['-X', dbUrl, '-P','pager=off','-v','ON_ERROR_STOP=1','-c', sql])).stdout },
  3: { title: 'Сборщик SQL из ПР12', command: 'node practice-12/examples/query-debug.js', run: async () => (await exec(process.execPath, ['practice-12/examples/query-debug.js'], { cwd: root })).stdout },
  4: { title: 'Тесты сохранения в PostgreSQL', command: 'DATABASE_URL=<учебная база kr4_tasks> npm run check:db', run: async () => { const result = await exec('npm', ['run','check:db'], { cwd: resolve(root,'practice-12'), env: { ...process.env, DATABASE_URL: dbUrl, NODE_DISABLE_COLORS: '1' } }); return result.stdout + result.stderr; } },
};
export async function runCase(id) {
  const c = cases[id];
  if (!c) throw new Error('Неизвестное задание.');
  const output = await c.run();
  const result = { title: c.title, command: c.command, output, executedAt: new Date().toISOString() };
  await writeFile(resolve(root, `control-04/results/task-${id}.json`), JSON.stringify(result,null,2));
  return result;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const id = process.argv[2];
  const result = await runCase(id);
  console.log(result.command + '\n\n' + result.output);
}
