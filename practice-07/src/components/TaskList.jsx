import { TaskItem } from './TaskItem.jsx';

export function TaskList({ tasks, categories, onToggle, onEdit, onDelete }) {
  if (tasks.length === 0) {
    return <p style={{ textAlign: 'center', color: '#6b7280' }}>Задачи не найдены</p>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => {
        const category = categories.find((c) => c.id === task.categoryId);
        return (
          <TaskItem
            key={task.id}
            task={task}
            categoryName={category ? category.name : 'Без категории'}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        );
      })}
    </div>
  );
}
