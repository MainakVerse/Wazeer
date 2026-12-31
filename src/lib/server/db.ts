import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { env } from "./env";

// Kept on globalThis so hot reloads do not open a new pool each time.
const store = globalThis as unknown as { pool?: Pool };

function pool() {
  store.pool ??= new Pool({
    // "require" already means full verification in pg; saying so silences its warning.
    connectionString: env("DATABASE_URL").replace("sslmode=require", "sslmode=verify-full"),
    max: 5,
    connectionTimeoutMillis: 15_000,
  });
  return store.pool;
}

export async function query<T extends QueryResultRow>(text: string, values: unknown[]) {
  return (await pool().query<T>(text, values)).rows;
}
