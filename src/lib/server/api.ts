import "server-only";

export const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Browsers send Origin on every POST; anything from another site is refused. */
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  return Boolean(origin && URL.canParse(origin) && new URL(origin).host === host);
}

// Only trustworthy behind a proxy that sets it (Vercel does). Per-email limits do not depend on it.
export const clientIp = (request: Request) => request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";

/** Reads a JSON object body and returns the named fields as strings. */
export async function readFields<K extends string>(request: Request, ...names: K[]) {
  const body: unknown = await request.json().catch(() => null);
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  return Object.fromEntries(names.map((n) => [n, typeof data[n] === "string" ? data[n] : ""])) as Record<K, string>;
}

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Logs the real cause on the server and returns a message that leaks nothing. */
export function serverError(where: string, error: unknown) {
  console.error(`[${where}]`, error);
  return fail("Something went wrong on our side. Please try again.", 500);
}
