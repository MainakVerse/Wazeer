import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ProjectDetail } from "@/components/pm/ProjectDetail";
import { Waiting } from "@/components/workspace/Waiting";
import { siteConfig } from "@/lib/config";
import { documentsFor } from "@/lib/documents";
import { isId } from "@/lib/server/clients";
import { query } from "@/lib/server/db";
import { sessionUser } from "@/lib/server/session";
import type { IntakeDocument } from "@/types/intake";

export const metadata: Metadata = {
  title: `Project Management | ${siteConfig.name}`,
};

/** Not cached: what is added or changed shows at once. */
async function Project({ params }: { params: Promise<{ id: string }> }) {
  if (!(await sessionUser())) redirect("/");
  const { id } = await params;
  const [project] = isId(id) ? await query<{ code: string }>("SELECT code FROM projects WHERE id = $1", [Number(id)]) : [];
  if (!project) notFound();
  // A project's code carries the intake it came from.
  const intakeId = Number(project.code.slice(4));
  // The newest of each delivery document, with the last version that can still be opened.
  const documents = await query<IntakeDocument>(
    `SELECT DISTINCT ON (d.kind) d.id, d.kind, d.status, r.id AS "readyId", to_char(COALESCE(r.created_at, d.created_at), 'YYYY-MM-DD') AS date
       FROM intake_documents d
       LEFT JOIN LATERAL (SELECT id, created_at FROM intake_documents WHERE intake_id = d.intake_id AND kind = d.kind AND status = 'ready' ORDER BY id DESC LIMIT 1) r ON true
      WHERE d.intake_id = $1 AND d.kind = ANY($2) ORDER BY d.kind, d.id DESC`,
    [intakeId, documentsFor("delivery").map((d) => d.kind)],
  );
  return <ProjectDetail key={id} id={Number(id)} intakeId={intakeId} documents={documents} />;
}

export default function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Waiting title="Project Management" error="" />}>
      <Project params={params} />
    </Suspense>
  );
}
