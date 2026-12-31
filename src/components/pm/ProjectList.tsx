"use client";

import { useRouter } from "next/navigation";
import { Board, CELL, ProjectName, StatusPill } from "@/components/board/Board";
import { useWorkspace } from "@/components/workspace/useWorkspace";
import type { Section } from "./ProjectSection";

/** The record each section keeps per project. */
const KEPT = {
  "Code Analysis": { href: "/code-analysis", kind: "codeScan", label: "Scans", about: "Code quality and maintainability, project by project." },
  "Security Analysis": { href: "/security-analysis", kind: "finding", label: "Findings", about: "Security risks, project by project." },
  "Performance Analysis": { href: "/performance-analysis", kind: "component", label: "Components", about: "Application, API and infrastructure performance, project by project." },
  "DevOps": { href: "/devops", kind: "deployment", label: "Deployments", about: "Deployments and pipelines, project by project." },
} as const;

/** The main page of a section: pick a project to see its own. */
export function ProjectList({ title }: { title: keyof typeof KEPT & Section }) {
  const router = useRouter();
  const { data, error } = useWorkspace();
  const { href, kind, label, about } = KEPT[title];
  const rows = data?.projects.map((p) => ({ ...p, count: data.records.filter((r) => r.kind === kind && r.projectId === p.id).length }));
  return (
    <Board
      title={title}
      subtitle={error || about}
      searchHint="Search projects or clients..."
      noun="projects"
      rows={rows}
      href={(r) => `${href}/${r.id}`}
      text={(r) => `${r.name} ${r.client} ${r.code}`}
      tabs={["All", "In Progress", "At Risk", "Completed"]}
      action="New Project"
      onAction={() => router.push("/project-management")}
      columns={[
        { label: "Project", sort: (r) => r.name },
        { label: "Client", sort: (r) => r.client },
        { label, sort: (r) => r.count },
        { label: "Status", sort: (r) => r.status },
      ]}
      cells={(r) => (
        <>
          <td className={CELL}><ProjectName href={`${href}/${r.id}`} name={r.name} about={r.code} /></td>
          <td className={CELL}>{r.client}</td>
          <td className={`${CELL} text-right tabular-nums`}>{r.count}</td>
          <td className={`${CELL} text-center`}><StatusPill status={r.status} /></td>
        </>
      )}
    />
  );
}
