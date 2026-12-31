import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Intake } from "@/components/intake/Intake";
import { siteConfig } from "@/lib/config";
import { query } from "@/lib/server/db";
import { sessionUser } from "@/lib/server/session";
import type { Intake as IntakeRecord } from "@/types/intake";

export const metadata: Metadata = {
  title: `Intake | ${siteConfig.name}`,
};

/** Not cached: what is added or changed shows at once. */
async function getIntakes() {
  // Checked here too: the layout is not re-rendered when moving between studio pages.
  if (!(await sessionUser())) return null;
  return query<IntakeRecord>(
    `SELECT i.id, c.name AS client, c.logo, i.title, i.service, i.source, i.owner, i.priority, i.status,
            i.estimate::float8 AS estimate,
            to_char(i.received, 'YYYY-MM-DD') AS received
       FROM intakes i
       JOIN clients c ON c.id = i.client_id
      ORDER BY i.received DESC, c.name`,
    [],
  );
}

async function Intakes() {
  const intakes = await getIntakes();
  if (!intakes) redirect("/");
  // Researched clients that have no intake yet.
  const waiting = await query<{ id: number; name: string }>(
    `SELECT c.id, c.name FROM clients c JOIN client_research r ON r.client_id = c.id
      WHERE NOT EXISTS (SELECT 1 FROM intakes i WHERE i.client_id = c.id) ORDER BY c.name`,
    [],
  );
  return <Intake intakes={intakes} waiting={waiting} />;
}

export default function IntakePage() {
  return (
    <Suspense fallback={<Intake />}>
      <Intakes />
    </Suspense>
  );
}
