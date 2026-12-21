import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Start the app on an ephemeral port against a throwaway database.
 *
 * By default this is a throwaway SQLite file (prisma/test.db). If
 * TEST_DATABASE_URL is a Postgres URL (postgres:// or postgresql://), the
 * tests run against that Postgres database instead and reset its schema.
 * The Prisma provider must match the URL; CI aligns it beforehand with
 * `node scripts/set-db-provider.js`.
 */
export async function startTestServer() {
  process.env.NODE_ENV = "test";
  const pgUrl = process.env.TEST_DATABASE_URL || "";
  const usePostgres = /^postgres(ql)?:\/\//.test(pgUrl);
  process.env.DATABASE_URL = usePostgres ? pgUrl : "file:./test.db";
  process.env.JWT_SECRET = "test-secret-".padEnd(48, "x");
  process.env.RATE_LIMIT_MAX = "1000";
  execSync("npx prisma db push --skip-generate --force-reset --accept-data-loss", {
    cwd: root,
    env: process.env,
    stdio: "ignore",
  });
  const { default: app } = await import("../src/app.js");
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  return { base, db: usePostgres ? "postgresql" : "sqlite", close: () => new Promise((r) => server.close(r)) };
}

export async function json(base, method, url, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(base + url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}
