import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";
import { DISCOVERY_STATUSES } from "@/types/intake";

/** Saves the typed notes, or moves the intake to discovery and sets where that stands. */
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "intake", async (user, body) => {
    const { id } = await context.params;
    if (body.discovery !== undefined) {
      const status = DISCOVERY_STATUSES.find((s) => s === body.discovery);
      if (!status) return fail("Unknown status.", 400);
      const today = new Date().toISOString().slice(0, 10);
      const started = { text: "Moved to discovery", author: user.name, date: today };
      const saved = isId(id)
        ? await query(
            `WITH d AS (
               UPDATE intake_details SET data = data || jsonb_build_object(
                   'discovery', jsonb_build_object('status', $2::text),
                   'savedAt', $3::text,
                   'activity', CASE WHEN data ? 'discovery' THEN data->'activity' ELSE (data->'activity') || $4::jsonb END)
                WHERE intake_id = $1 RETURNING intake_id)
             UPDATE intakes SET status = 'Approved' WHERE id IN (SELECT intake_id FROM d) RETURNING id`,
            [Number(id), status, today, JSON.stringify([started])],
          )
        : [];
      if (!saved.length) return fail("That intake no longer exists.", 404);
      await audit(user, `Set discovery to ${status}`);
      return Response.json({ ok: true });
    }
    if (typeof body.notes !== "string" || body.notes.length > 50_000) return fail("Notes can be up to 50,000 characters.", 400);
    const saved = isId(id)
      ? await query(
          `UPDATE intake_details SET data = data || jsonb_build_object('notes', $2::text, 'savedAt', to_char(now(), 'YYYY-MM-DD')) WHERE intake_id = $1 RETURNING intake_id`,
          [Number(id), body.notes],
        )
      : [];
    return saved.length ? Response.json({ ok: true }) : fail("That intake no longer exists.", 404);
  });
}
