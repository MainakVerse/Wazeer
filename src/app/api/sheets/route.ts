import { fail } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";

/** Budgets and legal drafts: saved whole, one row each. */
export async function POST(request: Request) {
  return signedIn(request, "sheets", async (user, body) => {
    const kind = String(body.kind);
    const data = body.data as Record<string, unknown> | null;
    const projectId = Number(body.projectId);
    const id = Number(body.id) || null;
    if ((kind !== "budget" && kind !== "draft") || !data || typeof data !== "object") return fail("Unknown record type.", 400);
    const title = String(data.title ?? "").trim();
    if (!title || title.length > 200) return fail("Give it a title of up to 200 characters.", 400);
    if (JSON.stringify(data).length > 100_000) return fail("That is too large to save.", 400);
    if (kind === "budget" && !(Array.isArray(data.lines) && data.lines.every((l) => l && typeof l === "object"))) return fail("The budget has no rows.", 400);
    if (kind === "draft" && typeof data.body !== "string") return fail("The draft is empty.", 400);
    if (!Number.isInteger(projectId) || !(await query("SELECT 1 FROM projects WHERE id = $1", [projectId])).length) return fail("That project no longer exists.", 400);
    const saved = { ...data, title, updated: new Date().toISOString() };
    const [row] = id
      ? await query<{ id: number }>("UPDATE records SET data = $4 WHERE id = $1 AND kind = $2 AND project_id = $3 RETURNING id", [id, kind, projectId, saved])
      : await query<{ id: number }>("INSERT INTO records (kind, project_id, data) VALUES ($1, $2, $3) RETURNING id", [kind, projectId, saved]);
    if (!row) return fail("That record no longer exists.", 404);
    await audit(user, `Saved ${kind}: ${title}`);
    return Response.json({ id: row.id });
  });
}

export async function DELETE(request: Request) {
  return signedIn(request, "sheets", async (user) => {
    const id = Number(new URL(request.url).searchParams.get("id"));
    if (!Number.isInteger(id)) return fail("That record no longer exists.", 404);
    const [gone] = await query<{ kind: string; data: { title: string } }>("DELETE FROM records WHERE id = $1 AND kind IN ('budget', 'draft') RETURNING kind, data", [id]);
    if (!gone) return fail("That record no longer exists.", 404);
    await audit(user, `Deleted ${gone.kind}: ${gone.data.title}`);
    return Response.json({ ok: true });
  });
}
