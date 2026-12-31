import type { Metadata } from "next";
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

/** Not cached: what is added or changed shows at once. */
async function getClients() {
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
