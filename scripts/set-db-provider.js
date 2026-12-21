/**
 * Align prisma/schema.prisma's datasource provider with DATABASE_URL.
 *
 * Prisma fixes the provider in the schema, so the same schema cannot talk to
 * SQLite and Postgres without editing it. This script rewrites only the
 * provider line:
 *   postgres:// or postgresql://  -> "postgresql"
 *   file:                        -> "sqlite"
 *
 * Usage: DATABASE_URL=postgresql://... node scripts/set-db-provider.js
 * Then run: npx prisma generate
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const schemaPath = path.join(root, "prisma", "schema.prisma");

// Load .env the same way the app does (real env vars win).
const envFile = path.join(root, ".env");
if (!process.env.DATABASE_URL && fs.existsSync(envFile) && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(envFile);
}

const url = process.env.DATABASE_URL || "";
let provider;
if (/^postgres(ql)?:\/\//.test(url)) provider = "postgresql";
else if (url.startsWith("file:")) provider = "sqlite";
else {
  console.error("DATABASE_URL must start with file:, postgres:// or postgresql://");
  process.exit(1);
}

const schema = fs.readFileSync(schemaPath, "utf8");
const re = /(datasource\s+db\s*\{[^}]*?provider\s*=\s*)"(sqlite|postgresql)"/;
if (!re.test(schema)) {
  console.error("Could not find datasource db provider in prisma/schema.prisma");
  process.exit(1);
}
const next = schema.replace(re, `$1"${provider}"`);
if (next !== schema) fs.writeFileSync(schemaPath, next);
console.log(`Prisma provider: ${provider}${next === schema ? " (unchanged)" : " (updated)"}`);
