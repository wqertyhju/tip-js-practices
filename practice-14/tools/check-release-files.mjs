import { readFile, stat } from "node:fs/promises";

const requiredFiles = [
  "README.md",
  "CHANGELOG.md",
  "docs/OPERATIONS.md",
  "docs/DEMO.md",
  "Dockerfile",
  "compose.yaml",
  ".github/workflows/quality.yml",
  ".env.example",
];

const placeholderPatterns = [/_заполнить_/i, /\bTODO\s+PR14\b/i, /\bЗАПОЛНИТЬ\b/];

let failed = false;

for (const file of requiredFiles) {
  try {
    await stat(file);
  } catch {
    console.error(`Нет релизного файла: ${file}`);
    failed = true;
  }
}

for (const file of ["README.md", "CHANGELOG.md", "docs/OPERATIONS.md", "docs/DEMO.md"]) {
  try {
    const content = await readFile(file, "utf8");
    for (const pattern of placeholderPatterns) {
      if (pattern.test(content)) {
        console.error(`Плейсхолдер ${pattern} найден в ${file}`);
        failed = true;
      }
    }
  } catch {
    // файла нет — уже учтено выше
  }
}

const pkgRaw = await readFile("package.json", "utf8");
const pkg = JSON.parse(pkgRaw.replace(/^\uFEFF/, ""));
const version = pkg.version;
if (version !== "1.0.0") {
  console.error(`Версия в package.json должна быть 1.0.0, получено: ${version}`);
  failed = true;
}

const changelog = await readFile("CHANGELOG.md", "utf8");
if (!changelog.includes("## [1.0.0]")) {
  console.error("CHANGELOG.md не содержит раздел ## [1.0.0]");
  failed = true;
}

if (failed) {
  process.exit(1);
}
console.log("Релизные документы в порядке.");
