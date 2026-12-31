import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ProjectManagement } from "@/components/board/ProjectManagement";
import { siteConfig } from "@/lib/config";
import { query } from "@/lib/server/db";
import { sessionUser } from "@/lib/server/session";

export const metadata: Metadata = {
  title: `Project Management | ${siteConfig.name}`,
};

/** Not cached: what is added or changed shows at once. */
async function Projects() {
  // Checked here too: the layout is not re-rendered when moving between studio pages.
  if (!(await sessionUser())) redirect("/");
  const waiting = await query<{ id: number; name: string }>(
    `SELECT i.id, c.name FROM intakes i JOIN clients c ON c.id = i.client_id JOIN intake_details d ON d.intake_id = i.id
      WHERE d.data ? 'discovery' AND NOT EXISTS (SELECT 1 FROM projects p WHERE p.code = 'PRJ-' || lpad(i.id::text, 4, '0'))
      ORDER BY c.name`,
    [],
  );
  return <ProjectManagement waiting={waiting} />;
}

export default function ProjectManagementPage() {
  return (
    <Suspense fallback={<ProjectManagement />}>
      <Projects />
    </Suspense>
  );
}
