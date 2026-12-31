"use client";

import { FileText, Flag, ListChecks, ShieldAlert, Users } from "lucide-react";
import { useState } from "react";
import { FrameTop, Tabs } from "@/components/analysis/Frame";
import { RecordsBoard } from "@/components/workspace/RecordsBoard";
import { useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import type { IntakeDocument } from "@/types/intake";
import { DeliveryDocuments } from "./DeliveryDocuments";
import { Tasks } from "./Tasks";
import { ProjectHeader } from "./ProjectHeader";
import { Team } from "./Team";

const SECTIONS = [["Tasks", ListChecks], ["Documents", FileText], ["Milestones", Flag], ["Risks", ShieldAlert], ["Team", Users]] as const;

/** One project's own page. Everything on it is narrowed to that project. */
export function ProjectDetail({ id, intakeId, documents }: { id: number; intakeId: number; documents: IntakeDocument[] }) {
  const { data: all, error, reload } = useWorkspace();
  const [section, setSection] = useState<string>("Tasks");
  const project = all?.projects.find((p) => p.id === id);
  if (!all || !project) return <Waiting title="Project Management" error={error} />;

  // Members belong to no project, so they stay.
  const data = { ...all, projects: [project], records: all.records.filter((r) => r.projectId === id || r.kind === "member") };
  const top = (
    <>
      <ProjectHeader project={project} section="Project Management" href="/project-management" />
      <Tabs tabs={SECTIONS} active={section} onChange={setSection} />
    </>
  );

  const shared = { title: "Project Management", data, reload } as const;

  return (
    <FrameTop.Provider value={top}>
      {section === "Tasks" ? <Tasks data={data} reload={reload} />
        : section === "Documents" ? <DeliveryDocuments intakeId={intakeId} documents={documents} />
        : section === "Team" ? <Team data={data} />
        : section === "Milestones" ? <RecordsBoard key="milestone" {...shared} kind="milestone" subtitle="Key dates and deliverables of the project." searchHint="Search milestones..." noun="milestones" action="New Milestone" tabs={["Planned", "In Progress", "Done"]} />
        : <RecordsBoard key="risk" {...shared} kind="risk" subtitle="Risks, issues, assumptions and dependencies (RAID log)." searchHint="Search the RAID log..." noun="entries" action="New Entry" tabs={["Open", "Mitigating", "Closed"]} />}
    </FrameTop.Provider>
  );
}
