import { createApp } from "./app.js";
import { pool } from "./db.js";
import { readConfig } from "./config.js";
import { createLogger } from "./logger.js";
import { createShutdown } from "./lifecycle.js";

const config = readConfig(process.env);
const logger = createLogger({ level: config.logLevel });

async function start() {
  try {
    const app = await createApp(undefined, {
      releaseVersion: config.releaseVersion,
      logger,
    });

    const server = app.listen(config.port, config.host, () => {
      logger.info("server_started", {
        host: config.host,
        port: config.port,
        releaseVersion: config.releaseVersion,
        environment: config.environment,
      });
    });

    const shutdown = createShutdown({ server, pool, logger, timeoutMs: 10_000 });

    process.on("SIGINT", () => {
      shutdown("SIGINT").then(() => {
        process.exitCode = 0;
      });
    });
    process.on("SIGTERM", () => {
      shutdown("SIGTERM").then(() => {
        process.exitCode = 0;
      });
    });
  } catch (error) {
    logger.error("startup_failed", { message: error.message });
    process.exitCode = 1;
  }
}

start();
