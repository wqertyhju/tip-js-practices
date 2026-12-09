import { once } from "node:events";
import { createApp } from "../../src/app.js";

export async function startTestServer(store, options = {}) {
  const app = await createApp(store, options);
  const server = app.listen(0);
  await once(server, "listening");
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    async close() {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    },
  };
}
