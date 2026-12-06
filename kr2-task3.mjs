import { createApiClient } from "./practice-05/src/api-client.js";
import { createTaskApi } from "./practice-05/src/task-api.js";

const client = createApiClient({ baseUrl: "http://127.0.0.1:5505/api" });
const api = createTaskApi(client);

async function main() {
  const { tasks, meta } = await api.getTasks({ completed: false, priority: "high" });
  console.log("id задач:", tasks.map(t => t.id));
  console.log("meta.total:", meta.total);
}

main();
