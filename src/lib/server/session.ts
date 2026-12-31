import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { User } from "@/types/user";
import { redis } from "./redis";

const COOKIE = "wazeer_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

// Redis holds only a hash of the token, so a leaked database cannot be replayed as cookies.
const key = (token: string) => `wazeer:session:${createHash("sha256").update(token).digest("hex")}`;

/** Ends the current session, if any, in Redis and in the browser. */
export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await redis().del(key(token));
  jar.delete(COOKIE);
}

export async function createSession(user: User) {
  await destroySession(); // never reuse an earlier session
  const token = randomBytes(32).toString("base64url");
  await redis().set(key(token), user, { ex: MAX_AGE });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function sessionUser() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  // Redis, and the Postgres reads that follow, use the clock: none of it may run during a prerender.
  await io();
  return redis().get<User>(key(token));
}
