import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { IntakeDetail } from "@/components/intake/IntakeDetail";
import { siteConfig } from "@/lib/config";
import { getIntake } from "@/lib/server/intake";

export const metadata: Metadata = {
  title: `Intake | ${siteConfig.name}`,
};

async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const intake = await getIntake((await params).id);
  if (intake === "signed-out") redirect("/");
  if (!intake) notFound();
  return <IntakeDetail intake={intake} />;
}

export default function IntakeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<IntakeDetail />}>
      <Detail params={params} />
    </Suspense>
  );
}
