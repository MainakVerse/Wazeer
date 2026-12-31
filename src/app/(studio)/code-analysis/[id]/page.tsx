import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectSection } from "@/components/pm/ProjectSection";
import { Waiting } from "@/components/workspace/Waiting";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: `Code Analysis | ${siteConfig.name}`,
};

async function Project({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectSection key={id} id={Number(id)} title="Code Analysis" />;
}

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Waiting title="Code Analysis" error="" />}>
      <Project params={params} />
    </Suspense>
  );
}
