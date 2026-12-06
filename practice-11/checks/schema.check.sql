BEGIN;
DO $$
DECLARE
    v_count integer;
BEGIN
    -- Проверка 1: количество категорий
    SELECT count(*) INTO v_count FROM public.categories;
    IF v_count <> 3 THEN RAISE EXCEPTION 'FAIL: categories count expected 3, got %', v_count; END IF;

    -- Проверка 2: количество задач
    SELECT count(*) INTO v_count FROM public.tasks;
    IF v_count <> 12 THEN RAISE EXCEPTION 'FAIL: tasks count expected 12, got %', v_count; END IF;

    -- Проверка 3: Q2 (невыполненные high в категории 2)
    SELECT count(*) INTO v_count FROM public.tasks WHERE completed = false AND priority = 'high' AND category_id = 2;
    IF v_count <> 2 THEN RAISE EXCEPTION 'FAIL: Q2 expected 2 tasks, got %', v_count; END IF;

    -- Проверка 4: Q6 (категории >= 4 задач). В методичке это Категория 2 (6 задач)
    SELECT count(*) INTO v_count FROM (
        SELECT c.id FROM public.categories c JOIN public.tasks t ON c.id = t.category_id
        GROUP BY c.id HAVING COUNT(t.id) >= 4
    ) sub;
    IF v_count <> 1 THEN RAISE EXCEPTION 'FAIL: Q6 expected 1 category, got %', v_count; END IF;

    -- Проверка 5: Вариант 3 (первая задача должна быть id 1)
    SELECT t.id INTO v_count FROM public.tasks t WHERE priority = 'high' ORDER BY completed DESC, id ASC LIMIT 1;
    IF v_count <> 1 THEN RAISE EXCEPTION 'FAIL: Variant 3 first task expected id 1, got %', v_count; END IF;

    RAISE NOTICE 'Все проверки PASSED!';
END $$;
ROLLBACK;