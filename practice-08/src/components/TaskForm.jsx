import { useState, useEffect } from 'react';
import { validateTaskDraft } from '../form-validation.js';

export function TaskForm({ categories, initialTask, onSave, onCancel, pending }) {
  const [draft, setDraft] = useState({
    title: '',
    priority: 'medium',
    categoryId: categories.length > 0 ? String(categories[0].id) : '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialTask) {
      setDraft({
        title: initialTask.title,
        priority: initialTask.priority,
        categoryId: String(initialTask.categoryId),
      });
    } else {
      setDraft({
        title: '',
        priority: 'medium',
        categoryId: categories.length > 0 ? String(categories[0].id) : '',
      });
    }
    setErrors({});
  }, [initialTask, categories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateTaskDraft(draft, categories);
    
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    // Вызов асинхронного onSave
    const success = await onSave(validation.value);
    if (success) {
      setDraft({
        title: '',
        priority: 'medium',
        categoryId: categories.length > 0 ? String(categories[0].id) : '',
      });
      setErrors({});
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <h3>{initialTask ? 'Редактировать задачу' : 'Новая задача'}</h3>
      
      <div style={{ marginBottom: '10px' }}>
        <input
          type="text"
          placeholder="Название задачи"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          disabled={pending}
        />
        {errors.title && <div className="error-message">{errors.title}</div>}
      </div>

      <div style={{ marginBottom: '10px', display: 'flex', gap: '10px' }}>
        <select
          value={draft.priority}
          onChange={(e) => setDraft({ ...draft, priority: e.target.value })}
          disabled={pending}
        >
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
        </select>

        <select
          value={draft.categoryId}
          onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
          disabled={pending}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button type="submit" className="primary" disabled={pending}>
          {pending ? 'Сохранение...' : 'Сохранить'}
        </button>
        {initialTask && (
          <button type="button" onClick={onCancel} disabled={pending}>Отмена</button>
        )}
      </div>
    </form>
  );
}