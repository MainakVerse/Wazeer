import { clean, KINDS } from "@/lib/records";
import { fail } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";

type Context = { params: Promise<{ id: string }> };

/** The record, unless it is gone or is one that cannot be changed by hand (the audit trail). */
async function find(context: Context, editable: boolean) {
  const { id } = await context.params;
  if (!/^\d{1,9}$/.test(id)) return;
  const [row] = await query<{ id: number; kind: string }>("SELECT id, kind FROM records WHERE id = $1", [Number(id)]);
  if (row && (Object.hasOwn(KINDS, row.kind) || (!editable && row.kind === "report"))) return row;
}

export async function PATCH(request: Request, context: Context) {
  return signedIn(request, "records", async (user, body) => {
    const row = await find(context, true);
    if (!row) return fail("That record no longer exists.", 404);
    const { data, projectId, error } = clean(KINDS[row.kind], body);
    if (!data) return fail(error, 400);
    if (projectId !== null && !(await query("SELECT 1 FROM projects WHERE id = $1", [projectId])).length) return fail("That project no longer exists.", 400);
    await query(// The form knows nothing of line items or the demo tag, so those are carried over.
    "UPDATE records SET project_id = $2, data = jsonb_strip_nulls(jsonb_build_object('lines', data->'lines', 'demo', data->'demo')) || $3::jsonb WHERE id = $1", [row.id, projectId, data]);
    await audit(user, `Updated ${row.kind}: ${data.title ?? data.number ?? data.person}`);
    return Response.json({ ok: true });
  });
}

export async function DELETE(request: Request, context: Context) {
  return signedIn(request, "records", async (user) => {
    const row = await find(context, false);
    if (!row) return fail("That record no longer exists.", 404);
    const [gone] = await query<{ data: Record<string, string> }>("DELETE FROM records WHERE id = $1 RETURNING data", [row.id]);
    await audit(user, `Deleted ${row.kind}: ${gone?.data.title ?? gone?.data.number ?? gone?.data.person}`);
    return Response.json({ ok: true });
  });
}
