import { clean, EDIT_PROJECT } from "@/lib/records";
import { fail } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "projects", async (user, body) => {
    const { id } = await context.params;
    const { data, error } = clean(EDIT_PROJECT, body);
    if (!data) return fail(error, 400);
    const rows = /^\d{1,9}$/.test(id)
      ? await query("UPDATE projects SET name = $2, value = $3, status = $4 WHERE id = $1 RETURNING id", [Number(id), data.name, Math.round(Number(data.value)), data.status])
      : [];
    if (!rows.length) return fail("That project no longer exists.", 404);
    await audit(user, `Updated project: ${data.name}`);
    return Response.json({ ok: true });
  });
}
