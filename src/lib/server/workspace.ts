import "server-only";
import { unstable_rethrow } from "next/navigation";
import type { Entry, Project, Saved } from "@/types/workspace";
import { fail, sameOrigin, serverError } from "./api";
import { query } from "./db";
import { allow } from "./redis";
import { sessionUser } from "./session";
import type { User } from "@/types/user";

export async function workspace() {
  const [projects, records, settings] = await Promise.all([
    query<Project>(
      `SELECT p.id, p.code, p.name, p.client_id AS "clientId", c.name AS client, p.value::float8 AS value, p.status
         FROM projects p JOIN clients c ON c.id = p.client_id ORDER BY p.code`,
      [],
    ),
    query<Entry>(`SELECT id, kind, project_id AS "projectId", data FROM records ORDER BY id`, []),
    query<{ key: string; data: Saved[string] }>("SELECT key, data FROM settings", []),
  ]);
  return { projects, records, settings: Object.fromEntries(settings.map((s) => [s.key, s.data])) as Saved };
}

/** The audit trail shown under Settings. */
export const audit = (user: User, title: string) =>
  query("INSERT INTO records (kind, data) VALUES ('audit', $1)", [{ title, actor: user.name, at: new Date().toISOString() }]);

/** A route for a signed-in user. Changes must also come from this site, and are rate limited. */
export async function signedIn(request: Request, where: string, handle: (user: User, body: Record<string, unknown>) => Promise<Response>) {
  const changes = request.method !== "GET";
  if (changes && !sameOrigin(request)) return fail("Request refused.", 403);
  try {
    const user = await sessionUser();
    if (!user) return fail("Please sign in again.", 401);
    if (changes && !(await allow(`write:${user.id}`, 120, 60))) return fail("Too many changes. Wait a minute.", 429);
    const json = request.headers.get("content-type")?.startsWith("application/json");
    // Uploads are left unread, for their route to take as form data.
    const body: unknown = changes && json ? await request.json().catch(() => null) : null;
    return await handle(user, (body && typeof body === "object" ? body : {}) as Record<string, unknown>);
  } catch (error) {
    // Next.js stops a prerender by throwing; that has to reach it, not the log.
    unstable_rethrow(error);
    return serverError(where, error);
  }
}
