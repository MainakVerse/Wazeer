import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ClientDetail } from "@/components/clients/ClientDetail";
import { siteConfig } from "@/lib/config";
import { loadClient } from "@/lib/server/clients";
import { sessionUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: `Client Research | ${siteConfig.name}`,
};

/** Not cached: what is added or changed shows at once. */
async function getClient(id: string) {
  if (!(await sessionUser())) return "signed-out";
  return loadClient(id);
}

async function Client({ params }: { params: Promise<{ id: string }> }) {
  const client = await getClient((await params).id);
  if (client === "signed-out") redirect("/");
  if (!client) notFound();
  return <ClientDetail key={client.id} client={client} />;
}

export default function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ClientDetail />}>
      <Client params={params} />
    </Suspense>
  );
}
