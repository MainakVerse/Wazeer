"use client";

import { LayoutDashboard, Newspaper } from "lucide-react";
import { useState } from "react";
import { CodeAnalysis } from "@/components/analysis/CodeAnalysis";
import { FrameTop, Tabs } from "@/components/analysis/Frame";
import { SecurityAnalysis } from "@/components/analysis/SecurityAnalysis";
import { Finance, FINANCE_TABS } from "@/components/finance/Finance";
import { Legal, LEGAL_TABS } from "@/components/legal/Legal";
import { DevOps } from "@/components/ops/DevOps";
import { Performance } from "@/components/ops/Performance";
import { Reports } from "@/components/reports/Reports";
import { ProjectScope, useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { ProjectHeader } from "./ProjectHeader";

const OPS_TABS = [["Overview", LayoutDashboard], ["Reports", Newspaper]] as const;

const SECTIONS = {
  "Finance": { href: "/finance", tabs: FINANCE_TABS, Page: Finance },
  "Legal": { href: "/legal", tabs: LEGAL_TABS, Page: Legal },
  "Code Analysis": { href: "/code-analysis", tabs: OPS_TABS, Page: CodeAnalysis },
  "Security Analysis": { href: "/security-analysis", tabs: OPS_TABS, Page: SecurityAnalysis },
  "Performance Analysis": { href: "/performance-analysis", tabs: OPS_TABS, Page: Performance },
  "DevOps": { href: "/devops", tabs: OPS_TABS, Page: DevOps },
} as const;

export type Section = keyof typeof SECTIONS;

/** One project's page in a section: its header, the section's tabs, and only its rows. */
export function ProjectSection({ id, title }: { id: number; title: Section }) {
  const { href, tabs, Page } = SECTIONS[title];
  const { data, error } = useWorkspace();
  const [tab, setTab] = useState<string>(tabs[0][0]);
  const project = data?.projects.find((p) => p.id === id);
  if (!data || !project) return <Waiting title={title} error={data ? "That project does not exist." : error} />;
  return (
    <ProjectScope.Provider value={id}>
      <FrameTop.Provider
        value={
          <>
            <ProjectHeader project={project} section={title} href={href} />
            <Tabs tabs={tabs} active={tab} onChange={setTab} />
          </>
        }
      >
        {/* Finance and Legal draw their own tabs; the rest share the report screen. */}
        {tab === "Reports" && title !== "Finance" && title !== "Legal" ? <Reports section={title} data={data} /> : <Page tab={tab} />}
      </FrameTop.Provider>
    </ProjectScope.Provider>
  );
}
