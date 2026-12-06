export function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  const priorityLabels = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };
  
  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div>
        <span className="task-title">{task.title}</span>
        <div style={{ fontSize: '0.85em', color: '#6b7280', marginTop: '4px' }}>
          <span className={`badge ${task.priority}`}>{priorityLabels[task.priority]}</span>
          {' • '} {categoryName} {' • '} {task.completed ? 'Выполнена' : 'В работе'}
        </div>
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <button onClick={() => onToggle(task.id)}>
          {task.completed ? 'Вернуть' : 'Выполнить'}
        </button>
        <button onClick={() => onEdit(task.id)}>Ред.</button>
        <button className="danger" onClick={() => onDelete(task.id)}>Удалить</button>
      </div>
    </div>
  );
}
