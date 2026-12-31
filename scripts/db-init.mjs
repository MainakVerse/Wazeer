// Creates the tables. Safe to run again. Usage: npm run db:init (add `-- --demo` for demo rows)
import { readFile } from "node:fs/promises";
import pg from "pg";
import { seedRecords } from "../db/seed-records.mjs";

const url = process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full");
if (!url) throw new Error("DATABASE_URL is not set");

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  await client.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));
  // Demo rows only when asked for, so a flushed database stays empty.
  if (process.argv.includes("--demo")) await seedRecords(client);
  console.log("Database schema is ready.");
} finally {
  await client.end();
}
