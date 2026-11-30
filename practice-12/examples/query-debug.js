import { buildListTasksQuery } from '../src/query-builders.js';
const query = buildListTasksQuery({ completed: false });
console.log('Фильтр:', JSON.stringify({ completed: false }));
console.log('SQL:', query.text.replace(/\s+/g, ' ').trim());
console.log('Параметры:', JSON.stringify(query.values));
