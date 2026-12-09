import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const TESTS_DIR = "tests";
const MARKER_PATTERN = /\b(?:test|it|describe)\s*\.\s*(?:only|skip|todo)\b/g;

async function collectJsFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectJsFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      files.push(full);
    }
  }
  return files;
}

const files = await collectJsFiles(TESTS_DIR);
const problems = [];

for (const file of files) {
  const source = await readFile(file, "utf8");
  const lines = source.split(/\r?\n/);
  lines.forEach((line, index) => {
    const matches = line.match(MARKER_PATTERN);
    if (matches) {
      for (const match of matches) {
        problems.push(`${file}:${index + 1}: ${match}`);
      }
    }
  });
}

if (problems.length > 0) {
  console.error("Найдены отключающие маркеры тестов (only/skip/todo):");
  for (const problem of problems) {
    console.error(`  ${problem}`);
  }
  console.error(`Всего: ${problems.length}`);
  process.exit(1);
}

console.log("Маркеры only/skip/todo не найдены.");
