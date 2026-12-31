import "server-only";
import type { IntakeData, IntakeDetails, IntakeDocument } from "@/types/intake";
import { query } from "./db";
import { sessionUser } from "./session";

/** Not cached: what is added or changed shows at once. */
export async function getIntake(id: string) {
  if (!(await sessionUser())) return "signed-out";
  if (!/^\d{1,9}$/.test(id)) return null;
  const [row] = await query<Pick<IntakeDetails, "client" | "title" | "status"> & { data: IntakeData }>(
    `SELECT c.name AS client, i.title, i.status, d.data
       FROM intakes i
       JOIN clients c ON c.id = i.client_id
       JOIN intake_details d ON d.intake_id = i.id
      WHERE i.id = $1`,
    [Number(id)],
  );
  if (!row) return null;
  // The newest of each kind.
  const documents = await query<IntakeDocument>(
    `SELECT DISTINCT ON (d.kind) d.id, d.kind, d.status, r.id AS "readyId", to_char(COALESCE(r.created_at, d.created_at), 'YYYY-MM-DD') AS date
       FROM intake_documents d
       LEFT JOIN LATERAL (SELECT id, created_at FROM intake_documents WHERE intake_id = d.intake_id AND kind = d.kind AND status = 'ready' ORDER BY id DESC LIMIT 1) r ON true
      WHERE d.intake_id = $1 ORDER BY d.kind, d.id DESC`,
    [Number(id)],
  );
  const { data, ...intake } = row;
  return { ...data, ...intake, id: Number(id), documents };
}
