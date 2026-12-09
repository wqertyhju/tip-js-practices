const base = process.env.SMOKE_BASE_URL || "http://127.0.0.1:5505";

async function check(name, url, validate) {
  const res = await fetch(url);
  const body = await res.json().catch(() => null);
  if (!validate(res, body)) {
    console.error(`FAIL ${name}: status=${res.status} body=${JSON.stringify(body)}`);
    process.exit(1);
  }
  console.log(`OK ${name}`);
}

await check(
  "health/live",
  `${base}/api/health/live`,
  (res, body) => res.status === 200 && body.status === "ok"
);
await check(
  "health/ready",
  `${base}/api/health/ready`,
  (res, body) => res.status === 200 && body.status === "ready" && typeof body.version === "string"
);
await check(
  "tasks",
  `${base}/api/tasks`,
  (res, body) => res.status === 200 && Array.isArray(body.data)
);

console.log("Smoke пройден.");
