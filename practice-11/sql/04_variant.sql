-- Вариант 3: Задачи высокого приоритета (выполненные сначала, затем по id)
SELECT id, title, completed, priority
FROM public.tasks
WHERE priority = 'high'
ORDER BY completed DESC, id ASC;