TRUNCATE TABLE public.tasks RESTART IDENTITY CASCADE;
TRUNCATE TABLE public.categories RESTART IDENTITY CASCADE;

INSERT INTO public.categories (name) VALUES
  ('Учёба'),
  ('Работа'),
  ('Дом');

INSERT INTO public.tasks (title, completed, priority, category_id) VALUES
  ('Изучить node:test', TRUE,  'high',   1),
  ('Написать модульные тесты', FALSE, 'high',   1),
  ('Проверить HTTP-контракт', FALSE, 'medium', 2),
  ('Настроить ESLint', TRUE,  'low',    2),
  ('Прогнать покрытие', FALSE, 'medium', 1);