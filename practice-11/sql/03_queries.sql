SELECT t.id, t.title, t.completed, t.priority, c.name AS category_name
FROM public.tasks t JOIN public.categories c ON c.id = t.category_id ORDER BY t.id;

SELECT id, title, priority, created_at FROM public.tasks
WHERE completed = false AND priority = 'high' AND category_id = 2 ORDER BY id;

SELECT id, title FROM public.tasks WHERE title ILIKE '%ПРОВЕР%' ORDER BY id;

SELECT c.id, c.name, count(t.id) AS total FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id GROUP BY c.id, c.name ORDER BY c.id;

SELECT c.id, c.name, count(t.id) FILTER (WHERE t.completed) AS completed,
count(t.id) FILTER (WHERE NOT t.completed) AS active FROM public.categories c
LEFT JOIN public.tasks t ON t.category_id = c.id GROUP BY c.id, c.name ORDER BY c.id;

SELECT c.id, c.name, count(t.id) AS total FROM public.categories c
JOIN public.tasks t ON t.category_id = c.id GROUP BY c.id, c.name HAVING count(t.id) >= 4 ORDER BY c.id;

SELECT id, title, completed, priority, category_id AS "categoryId" FROM public.tasks WHERE id = 4 ORDER BY id;

SELECT id, title, completed, priority, created_at FROM public.tasks
WHERE completed = false AND priority = 'high' ORDER BY created_at, id;
