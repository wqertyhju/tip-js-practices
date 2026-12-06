export function TaskStats({ stats }) {
  return (
    <div className="stats">
      <strong>Статистика:</strong> Всего: {stats.total} | Выполнено: {stats.completed} | В работе: {stats.active}
    </div>
  );
}
