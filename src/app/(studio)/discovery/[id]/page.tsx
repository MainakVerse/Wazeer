import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { DiscoveryDetail } from "@/components/discovery/DiscoveryDetail";
import { siteConfig } from "@/lib/config";
import { loadDiscovery } from "@/lib/server/discovery";
import { getIntake } from "@/lib/server/intake";

export const metadata: Metadata = {
  title: `Discovery | ${siteConfig.name}`,
};

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const intake = await getIntake((await params).id);
  if (intake === "signed-out") redirect("/");
  if (!intake?.discovery) notFound();
  const discovery = await loadDiscovery(intake.id);
  if (!discovery) notFound();
  return <DiscoveryDetail intake={intake} discovery={discovery} />;
}

export default function DiscoveryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<DiscoveryDetail />}>
      <Detail params={params} />
    </Suspense>
  );
}
