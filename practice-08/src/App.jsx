import { useState } from 'react';
import { api } from './task-api.js';
import { useTaskData } from './hooks/useTaskData.js';
import { createInitialFilters } from './variant.js';
import { TaskFilters } from './components/TaskFilters.jsx';
import { TaskList } from './components/TaskList.jsx';
import { TaskForm } from './components/TaskForm.jsx';
import { TaskStats } from './components/TaskStats.jsx';

export default function App() {
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);

  // Использование кастомного хука
  const {
    snapshot,
    status,
    error,
    mutationError,
    pending,
    refresh,
    saveTask,
    toggleTask,
    deleteTask
  } = useTaskData({ api, filters });

  const { tasks, categories, meta } = snapshot;
  const editingTask = editingId ? tasks.find(t => t.id === editingId) : null;

  // Сохранение (создание или редактирование)
  const handleSave = async (value) => {
    const isSaved = await saveTask(editingId, value);
    if (isSaved) {
      setEditingId(null); // Сбрасываем редактирование только при успехе
    }
    return isSaved;
  };

  // Удаление с подтверждением
  const handleDelete = async (id) => {
    if (window.confirm('Вы уверены, что хотите удалить задачу?')) {
      const isDeleted = await deleteTask(id);
      if (isDeleted && editingId === id) {
        setEditingId(null);
      }
    }
  };

  // Переключение статуса
  const handleToggle = (task) => {
    toggleTask(task);
  };

  // Вычисляем статистику на основе текущей выборки (snapshot)
  const stats = {
    total: meta.total,
    completed: tasks.filter(t => t.completed).length,
    active: tasks.filter(t => !t.completed).length,
  };

  const isInitialLoading = status === 'loading' && tasks.length === 0;
  const isRefreshing = status === 'loading' && tasks.length > 0;

  return (
    <div className="app-container">
      <h1>Управление задачами (ПР8 - API)</h1>

      {/* Сообщения об ошибках */}
      {error && (
        <div className="error-message" style={{ padding: '10px', background: '#fee2e2', borderRadius: '6px', marginBottom: '10px' }}>
          <strong>Ошибка загрузки:</strong> {error.message}
          <button onClick={refresh} style={{ marginLeft: '10px' }}>Повторить</button>
        </div>
      )}
      
      {mutationError && (
        <div className="error-message" style={{ padding: '10px', background: '#fee2e2', borderRadius: '6px', marginBottom: '10px' }}>
          <strong>Ошибка сохранения:</strong> {mutationError.message}
        </div>
      )}

      {/* Блокируем форму, если идет загрузка или есть ошибка данных */}
      {(!error || tasks.length > 0) && (
        <TaskForm
          key={editingId ?? 'new'}
          categories={categories}
          initialTask={editingTask}
          onSave={handleSave}
          onCancel={() => setEditingId(null)}
          pending={pending || isRefreshing || isInitialLoading}
        />
      )}

      <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />

      <TaskFilters 
        filters={filters} 
        categories={categories} 
        onChange={setFilters} 
        onRefresh={refresh}
        isRefreshing={isRefreshing}
      />
      
      {isInitialLoading ? (
        <p style={{ textAlign: 'center', color: '#6b7280' }}>Загрузка задач...</p>
      ) : (
        <TaskList
          tasks={tasks}
          categories={categories}
          onToggle={handleToggle}
          onEdit={setEditingId}
          onDelete={handleDelete}
        />
      )}

      <TaskStats stats={stats} />
    </div>
  );
}