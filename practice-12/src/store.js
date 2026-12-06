import { pool } from './db.js';

export function createStore() {
  return {
    async ping() {
      await pool.query('SELECT 1 AS ok');
    },

    async listCategories() {
      const res = await pool.query('SELECT id, name FROM public.categories ORDER BY id');
      return res.rows;
    },

    async listTasks(filters) {
      let sql = 'SELECT id, title, completed, priority, category_id AS "categoryId" FROM public.tasks';
      const conditions = [];
      const values = [];

      if (filters.completed !== null) {
        values.push(filters.completed);
        conditions.push(`completed = $${values.length}`);
      }
      if (filters.priority !== null) {
        values.push(filters.priority);
        conditions.push(`priority = $${values.length}`);
      }
      if (filters.categoryId !== null) {
        values.push(filters.categoryId);
        conditions.push(`category_id = $${values.length}`);
      }
      if (filters.q !== '') {
        // Экранируем спецсимволы для ILIKE
        const search = filters.q.replace(/[\\%_]/g, '\\$&');
        values.push(`%${search}%`);
        conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
      }

      if (conditions.length > 0) {
        sql += ' WHERE ' + conditions.join(' AND ');
      }
      sql += ' ORDER BY id';

      const res = await pool.query(sql, values);
      return res.rows;
    },

    async getTask(id) {
      const res = await pool.query(
        'SELECT id, title, completed, priority, category_id AS "categoryId" FROM public.tasks WHERE id = $1',
        [id]
      );
      return res.rows[0] || null;
    },

    async createTask(value) {
      const res = await pool.query(
        `INSERT INTO public.tasks (title, priority, category_id)
         VALUES ($1, $2, $3)
         RETURNING id, title, completed, priority, category_id AS "categoryId"`,
        [value.title, value.priority, value.categoryId]
      );
      return res.rows[0];
    },

    async updateTask(id, changes) {
      const allowed = { title: 'title', priority: 'priority', categoryId: 'category_id', completed: 'completed' };
      const sets = [];
      const values = [];

      for (const [key, val] of Object.entries(changes)) {
        if (allowed[key]) {
          values.push(val);
          sets.push(`${allowed[key]} = $${values.length}`);
        }
      }

      if (sets.length === 0) return null;

      values.push(id);
      const sql = `
        UPDATE public.tasks SET ${sets.join(', ')}
        WHERE id = $${values.length}
        RETURNING id, title, completed, priority, category_id AS "categoryId"
      `;

      const res = await pool.query(sql, values);
      return res.rows[0] || null;
    },

    async deleteTask(id) {
      const res = await pool.query('DELETE FROM public.tasks WHERE id = $1', [id]);
      return res.rowCount === 1;
    }
  };
}