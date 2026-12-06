-- Категории
INSERT INTO public.categories (id, name) VALUES
(1, 'Учёба'),
(2, 'Проект'),
(3, 'Личное');

-- Задачи (распределены так, чтобы Категория 2 имела 6 задач, а Категория 1 - 3)
INSERT INTO public.tasks (id, title, completed, priority, category_id) VALUES
(1, 'Сдать ПР6', true, 'high', 1),
(4, 'Подготовить модель задач', false, 'high', 2),
(7, 'Проверить фильтры', false, 'low', 1),
(10, 'Исправить баг с удалением', false, 'medium', 2),
(13, 'Собрать React-приложение', true, 'high', 2),
(16, 'Прочитать документацию React', false, 'high', 2),
(19, 'Купить продукты', false, 'medium', 3),
(22, 'Сделать зарядку', false, 'low', 3),
(25, 'Доработать стили', true, 'high', 2),
(28, 'Подготовиться к защите', false, 'medium', 2),
(31, 'ПРОВЕРИТЬ API', true, 'low', 3),
(34, 'ПРОВЕРИТЬ React API', false, 'high', 1);

-- Синхронизация sequence
SELECT setval(pg_get_serial_sequence('public.categories', 'id'), (SELECT max(id) FROM public.categories), true);
SELECT setval(pg_get_serial_sequence('public.tasks', 'id'), (SELECT max(id) FROM public.tasks), true);