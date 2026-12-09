import { readFile } from "node:fs/promises";
import { pool } from "../src/db.js";

const schema = await readFile("sql/schema.sql", "utf8");
const seed = await readFile("sql/seed.sql", "utf8");

await pool.query(schema);
await pool.query(seed);
await pool.end();
console.log("База подготовлена: schema + seed.");
