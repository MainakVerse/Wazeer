import { after } from "next/server";
import { documentOf } from "@/lib/documents";
import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query, transaction } from "@/lib/server/db";
import { runJob } from "@/lib/server/jobs";
import { allow } from "@/lib/server/redis";
import { audit, signedIn } from "@/lib/server/workspace";

export const maxDuration = 300;

/** Starts an analysis or a set of documents. The work carries on after the reply. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "jobs", async (user, body) => {
    const { id } = await context.params;
    const type = body.type;
    if (type !== "analyse" && type !== "documents") return fail("Unknown request.", 400);
    const kinds = type === "documents" && Array.isArray(body.kinds) ? [...new Set(body.kinds.map(String))].filter(documentOf) : [];
    if (type === "documents" && !kinds.length) return fail("Choose at least one document.", 400);
    if (!isId(id) || !(await query("SELECT 1 FROM intakes WHERE id = $1", [Number(id)])).length) return fail("That intake no longer exists.", 404);
    const [setting] = await query<{ training: boolean | null }>("SELECT (data->>'training')::boolean AS training FROM settings WHERE key = 'Data & Privacy'", []);
    if (setting?.training === false) return fail("AI is turned off in Settings → Data & Privacy.", 403);
    if ((await query("SELECT 1 FROM jobs WHERE intake_id = $1 AND type = $2 AND status = 'running'", [Number(id), type])).length) return fail("This is already being worked on.", 409);
    if (!(await allow(`ai:${user.id}`, 20, 60 * 60))) return fail("AI limit reached (20 an hour). Try again later.", 429);

    const data = { prompt: String(body.prompt ?? "").trim().slice(0, 2000) };
    const job = await transaction(async (run) => {
      const [row] = await run<{ id: number }>("INSERT INTO jobs (user_id, intake_id, type, data) VALUES ($1, $2, $3, $4) RETURNING id", [user.id, Number(id), type, data]);
      for (const kind of kinds) await run("INSERT INTO intake_documents (job_id, intake_id, kind) VALUES ($1, $2, $3)", [row.id, Number(id), kind]);
      return row.id;
    });
    after(() => runJob(job));
    await audit(user, type === "analyse" ? "Analysed an intake" : `Generated ${kinds.length} document(s)`);
    return Response.json({ id: job });
  });
}
