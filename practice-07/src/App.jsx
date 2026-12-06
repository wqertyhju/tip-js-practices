import { useState } from 'react';
import { categories, initialTasks } from './data.js';
import { createInitialFilters } from './variant.js';
import { selectTasks, getTaskStats, addTask, updateTask, toggleTask, removeTask } from './domain/task-service.js';
import { TaskStats } from './components/TaskStats.jsx';
import { TaskFilters } from './components/TaskFilters.jsx';
import { TaskList } from './components/TaskList.jsx';
import { TaskForm } from './components/TaskForm.jsx';

export default function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);

  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = editingId ? tasks.find((t) => t.id === editingId) : null;

  const handleSave = (value) => {
    if (editingId) {
      setTasks((prev) => updateTask(prev, editingId, value));
      setEditingId(null);
    } else {
      const nextId = tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
      setTasks((prev) => addTask(prev, value, nextId));
    }
    return true;
  };

  const handleToggle = (id) => setTasks((prev) => toggleTask(prev, id));

  const handleDelete = (id) => {
    if (window.confirm('Вы уверены, что хотите удалить задачу?')) {
      setTasks((prev) => removeTask(prev, id));
      if (editingId === id) setEditingId(null);
    }
  };

  return (
    <div className="app-container">
      <h1>Управление задачами (ПР7)</h1>
      
      <TaskForm
        key={editingId ?? 'new'}
        categories={categories}
        initialTask={editingTask}
        onSave={handleSave}
        onCancel={() => setEditingId(null)}
      />

      <hr style={{ margin: '20px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />

      <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
      
      <TaskList
        tasks={visibleTasks}
        categories={categories}
        onToggle={handleToggle}
        onEdit={setEditingId}
        onDelete={handleDelete}
      />

      <TaskStats stats={stats} />
    </div>
  );
}
