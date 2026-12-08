import { createApp } from "./app.js";
import { pool } from "./db.js";

const PORT = process.env.API_PORT || 5505;

async function start() {
  try {
    const app = await createApp();
    const server = app.listen(PORT, () => {
      console.log(`Server running at http://127.0.0.1:${PORT}/api`);
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      console.log("Остановка сервера...");
      server.close(async () => {
        await pool.end();
        process.exit(0);
      });
    });
  } catch (err) {
    console.error("Ошибка запуска:", err.message);
    process.exit(1);
  }
}

start();
