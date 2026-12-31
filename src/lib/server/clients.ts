import "server-only";
import type { ClientDetails, ClientResearchData } from "@/types/client";
import { query } from "./db";

export const isId = (value: string) => /^\d{1,9}$/.test(value);

/** Everything a client's own page shows. */
export async function loadClient(id: string): Promise<ClientDetails | null> {
  if (!isId(id)) return null;
  const [row] = await query<{ id: number; name: string; logo: string | null; data: ClientResearchData; intakeId: number | null }>(
    `SELECT c.id, c.name, c.logo, r.data, i.id AS "intakeId"
       FROM clients c
       JOIN client_research r ON r.client_id = c.id
       LEFT JOIN intakes i ON i.client_id = c.id
      WHERE c.id = $1`,
    [Number(id)],
  );
  if (!row) return null;
  const files = await query<ClientDetails["files"][number]>(
    `SELECT id, name, size, author, to_char(created_at, 'YYYY-MM-DD') AS date FROM client_files WHERE client_id = $1 ORDER BY id DESC`,
    [row.id],
  );
  return { ...row.data, id: row.id, name: row.name, logo: row.logo, intakeId: row.intakeId, files };
}
