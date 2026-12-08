import { request } from "./api-client.js";

export function createApi() {
  return {
    async loadInitialData(filters, { signal }) {
      const params = new URLSearchParams();
      if (filters.q) {
        params.append("q", filters.q);
      }
      if (filters.completed) {
        params.append("completed", filters.completed);
      }
      if (filters.priority) {
        params.append("priority", filters.priority);
      }
      if (filters.categoryId) {
        params.append("categoryId", filters.categoryId);
      }

      const query = params.toString() ? `?${params.toString()}` : "";

      const [tasksRes, categoriesRes] = await Promise.all([
        request(`/tasks${query}`, { signal }),
        request("/categories", { signal }),
      ]);

      return {
        tasks: tasksRes.data,
        categories: categoriesRes.data,
        meta: tasksRes.meta,
      };
    },
    async createTask(value, { signal }) {
      const res = await request("/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
        signal,
      });
      return res.data;
    },
    async updateTask(id, value, { signal }) {
      const res = await request(`/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(value),
        signal,
      });
      return res.data;
    },
    async setTaskCompleted(id, completed, { signal }) {
      const res = await request(`/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed }),
        signal,
      });
      return res.data;
    },
    async deleteTask(id, { signal }) {
      await request(`/tasks/${id}`, { method: "DELETE", signal });
    },
  };
}

export const api = createApi();
