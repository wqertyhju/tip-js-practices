export function TaskFilters({ filters, categories, onChange, onRefresh, isRefreshing }) {
  const handleChange = (field, value) => {
    onChange({ ...filters, [field]: value });
  };

  return (
    <div className="filters" style={{ alignItems: 'center' }}>
      <input
        type="text"
        placeholder="Поиск по названию..."
        value={filters.q}
        onChange={(e) => handleChange('q', e.target.value)}
      />
      <select value={filters.completed} onChange={(e) => handleChange('completed', e.target.value)}>
        <option value="">Все статусы</option>
        <option value="true">Выполненные</option>
        <option value="false">В работе</option>
      </select>
      <select value={filters.priority} onChange={(e) => handleChange('priority', e.target.value)}>
        <option value="">Любой приоритет</option>
        <option value="low">Низкий</option>
        <option value="medium">Средний</option>
        <option value="high">Высокий</option>
      </select>
      <select value={filters.categoryId} onChange={(e) => handleChange('categoryId', e.target.value)}>
        <option value="">Все категории</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <button onClick={() => onChange({ q: '', completed: '', priority: '', categoryId: '' })}>
        Сбросить
      </button>
      <button onClick={onRefresh} disabled={isRefreshing} className="primary">
        {isRefreshing ? 'Обновление...' : 'Обновить'}
      </button>
    </div>
  );
}