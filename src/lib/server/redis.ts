import "server-only";
import { Redis } from "@upstash/redis";
import { env } from "./env";

let client: Redis | undefined;

export function redis() {
  client ??= new Redis({ url: env("UPSTASH_REDIS_REST_URL"), token: env("UPSTASH_REDIS_REST_TOKEN") });
  return client;
}

/** Counts a hit and reports whether the caller is still within `limit` per window. */
export async function allow(key: string, limit: number, seconds: number) {
  const name = `wazeer:rate:${key}`;
  const [count] = await redis().multi().incr(name).expire(name, seconds, "NX").exec<[number, number]>();
  return count <= limit;
}
