import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Discovery } from "@/components/board/Discovery";
import { siteConfig } from "@/lib/config";
import { query } from "@/lib/server/db";
import { sessionUser } from "@/lib/server/session";
import type { Engagement } from "@/types/intake";

export const metadata: Metadata = {
  title: `Discovery | ${siteConfig.name}`,
};

/** Not cached: what is added or changed shows at once. */
async function Engagements() {
  // Checked here too: the layout is not re-rendered when moving between studio pages.
  if (!(await sessionUser())) redirect("/");
  const [engagements, waiting] = await Promise.all([
    query<Engagement>(
      `SELECT i.id, c.name AS client, c.logo, c.industry, i.title, i.service, coalesce(nullif(x.data->'fields'->>'owner', ''), i.owner) AS owner,
              d.data->>'savedAt' AS updated, d.data->'discovery'->>'status' AS status
         FROM intakes i
         JOIN clients c ON c.id = i.client_id
         JOIN intake_details d ON d.intake_id = i.id
         LEFT JOIN discoveries x ON x.intake_id = i.id
        WHERE d.data ? 'discovery'
        ORDER BY updated DESC, c.name`,
      [],
    ),
    // Intakes that have not moved on yet.
    query<{ id: number; name: string }>(
      `SELECT i.id, c.name FROM intakes i JOIN clients c ON c.id = i.client_id JOIN intake_details d ON d.intake_id = i.id
        WHERE NOT d.data ? 'discovery' ORDER BY c.name`,
      [],
    ),
  ]);
  return <Discovery engagements={engagements} waiting={waiting} />;
}

export default function DiscoveryPage() {
  return (
    <Suspense fallback={<Discovery />}>
      <Engagements />
    </Suspense>
  );
}
