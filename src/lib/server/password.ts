import "server-only";
import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const COST: ScryptOptions = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 64, COST, (error, key) => (error ? reject(error) : resolve(key))),
  );

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `scrypt$${salt.toString("base64")}$${(await derive(password, salt)).toString("base64")}`;
}

/** Without a stored hash this still does the same work, so timing does not reveal unknown emails. */
export async function verifyPassword(password: string, stored?: string) {
  const [, salt, hash] = stored?.split("$") ?? [];
  const actual = await derive(password, salt ? Buffer.from(salt, "base64") : Buffer.alloc(16));
  const expected = hash ? Buffer.from(hash, "base64") : Buffer.alloc(64);
  return timingSafeEqual(actual, expected) && Boolean(hash);
}
