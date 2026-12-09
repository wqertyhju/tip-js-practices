import pg from "pg";
import { readConfig } from "./config.js";

const { Pool } = pg;

const config = readConfig(process.env);

export const pool = new Pool({
  connectionString: config.connectionString,
});

pool.on("error", (err) => {
  console.error("Ошибка БД:", err.message);
});
