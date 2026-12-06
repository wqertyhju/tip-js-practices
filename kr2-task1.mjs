import { validateTaskDraft } from "./practice-04/src/form-validation.js";

const tasks = [];
const baseDraft = { id: "20", priority: "high" };

// Вызов 1: с пробелами
const r1 = validateTaskDraft({ ...baseDraft, title: " Изучить localStorage " }, tasks);
console.log("--- Вызов 1 ---");
console.log("ok:", r1.ok);
if (r1.ok) console.log("value.title:", JSON.stringify(r1.value.title));

// Вызов 2: только пробелы
const r2 = validateTaskDraft({ ...baseDraft, title: " " }, tasks);
console.log("\n--- Вызов 2 ---");
console.log("ok:", r2.ok);
if (!r2.ok) console.log("errors.title:", r2.errors.title);
