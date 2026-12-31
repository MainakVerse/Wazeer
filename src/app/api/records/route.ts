import { clean, KINDS } from "@/lib/records";
import { fail } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";

export async function POST(request: Request) {
  return signedIn(request, "records", async (user, body) => {
    const kind = String(body.kind);
    if (!Object.hasOwn(KINDS, kind)) return fail("Unknown record type.", 400);
    const { data, projectId, error } = clean(KINDS[kind], body);
    if (!data) return fail(error, 400);
    if (projectId !== null && !(await query("SELECT 1 FROM projects WHERE id = $1", [projectId])).length) return fail("That project no longer exists.", 400);
    await query("INSERT INTO records (kind, project_id, data) VALUES ($1, $2, $3)", [kind, projectId, data]);
    await audit(user, `Added ${kind}: ${data.title ?? data.number ?? data.person}`);
    return Response.json({ ok: true });
  });
}
