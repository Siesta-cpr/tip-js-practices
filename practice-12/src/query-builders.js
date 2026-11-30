
export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters = {}) {
  const conditions = [];
  const values = [];
  const add = (column, value) => {
    values.push(value);
    conditions.push(`${column} = $${values.length}`);
  };
  if (filters.completed !== null && filters.completed !== undefined) {
    add('completed', filters.completed);
  }
  if (filters.priority !== null && filters.priority !== undefined) {
    add('priority', filters.priority);
  }
  if (filters.categoryId !== null && filters.categoryId !== undefined) {
    add('category_id', filters.categoryId);
  }
  if (filters.q) {
    values.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }
  const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
  return {
    text: `SELECT ${taskColumns} FROM public.tasks${where} ORDER BY id`,
    values,
  };
}

export function buildUpdateTaskQuery(id, changes) {
  const fields = {
    title: 'title', completed: 'completed',
    priority: 'priority', categoryId: 'category_id',
  };
  if (!changes || Object.keys(changes).some(key => !Object.hasOwn(fields, key))) {
    throw new TypeError('Неизвестное поле.');
  }
  const values = [];
  const assignments = [];
  for (const [key, column] of Object.entries(fields)) {
    if (Object.hasOwn(changes, key)) {
      values.push(changes[key]);
      assignments.push(`${column} = $${values.length}`);
    }
  }
  if (!assignments.length) throw new TypeError('Нет изменяемых полей.');
  values.push(id);
  return {
    text: `UPDATE public.tasks SET ${assignments.join(', ')}` +
      ` WHERE id = $${values.length} RETURNING ${taskColumns}`,
    values,
  };
}
