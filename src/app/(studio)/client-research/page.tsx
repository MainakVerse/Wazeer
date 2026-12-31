import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ClientResearch } from "@/components/clients/ClientResearch";
import { siteConfig } from "@/lib/config";
import { query } from "@/lib/server/db";
import { sessionUser } from "@/lib/server/session";
import type { Client } from "@/types/client";

export const metadata: Metadata = {
  title: `Client Research | ${siteConfig.name}`,
};

/**
 * Cached in this browser only, never on the server, so that the page is prefetched and opens at
 * once. Five minutes is the shortest life Next includes in that prefetch; a change to the clients
 * can take that long to show without a reload.
 */
async function getClients() {
  "use cache: private";
  cacheLife({ stale: 300 });

  // Checked here too: the layout is not re-rendered when moving between studio pages.
  if (!(await sessionUser())) return null;
  return query<Client>(
    `SELECT id, name, logo, industry, city, status,
            contact_name AS "contactName",
            contact_email AS "contactEmail",
            annual_value::float8 AS "annualValue",
            to_char(last_contacted, 'YYYY-MM-DD') AS "lastContacted"
       FROM clients
      ORDER BY name`,
    [],
  );
}

async function Clients() {
  const clients = await getClients();
  if (!clients) redirect("/");
  return <ClientResearch clients={clients} />;
}

export default function ClientResearchPage() {
  return (
    <Suspense fallback={<ClientResearch />}>
      <Clients />
    </Suspense>
  );
}
