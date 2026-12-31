import { after } from "next/server";
import { query } from "@/lib/server/db";
import { resumeJobs } from "@/lib/server/jobs";
import { signedIn } from "@/lib/server/workspace";
import type { Notice } from "@/types/intake";

export const maxDuration = 300;

/** The user's AI work, newest first. Looking also restarts anything a restart left unfinished. */
export async function GET(request: Request) {
  return signedIn(request, "notifications", async (user) => {
    const jobs = await query<Notice>(
      `SELECT j.id, j.intake_id AS "intakeId", j.type, j.status, j.summary, j.seen, c.name AS client, coalesce(j.finished_at, j.created_at) AS at,
              EXISTS (SELECT 1 FROM intake_details x WHERE x.intake_id = j.intake_id AND x.data ? 'discovery') AS discovery,
              (SELECT count(*)::int FROM intake_documents d WHERE d.job_id = j.id AND d.status <> 'pending') AS done,
              (SELECT count(*)::int FROM intake_documents d WHERE d.job_id = j.id) AS total
         FROM jobs j JOIN intakes i ON i.id = j.intake_id JOIN clients c ON c.id = i.client_id
        WHERE j.user_id = $1 ORDER BY j.id DESC LIMIT 20`,
      [user.id],
    );
    if (jobs.some((j) => j.status === "running")) after(() => resumeJobs(user.id));
    return Response.json({ jobs });
  });
}

/** Marks one as read, or all of them. */
export async function POST(request: Request) {
  return signedIn(request, "notifications", async (user, body) => {
    const id = Number.isInteger(body.id) ? (body.id as number) : null;
    await query("UPDATE jobs SET seen = true WHERE user_id = $1 AND status <> 'running' AND ($2::int IS NULL OR id = $2)", [user.id, id]);
    return Response.json({ ok: true });
  });
}
