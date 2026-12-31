"use client";

import { useState } from "react";
import { CodeAnalysis } from "@/components/analysis/CodeAnalysis";
import { FrameTop, Tabs } from "@/components/analysis/Frame";
import { SecurityAnalysis } from "@/components/analysis/SecurityAnalysis";
import { Finance, FINANCE_TABS } from "@/components/finance/Finance";
import { Legal, LEGAL_TABS } from "@/components/legal/Legal";
import { DevOps } from "@/components/ops/DevOps";
import { Performance } from "@/components/ops/Performance";
import { ProjectScope, useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { ProjectHeader } from "./ProjectHeader";

const SECTIONS = {
  "Finance": { href: "/finance", tabs: FINANCE_TABS, Page: Finance },
  "Legal": { href: "/legal", tabs: LEGAL_TABS, Page: Legal },
  "Code Analysis": { href: "/code-analysis", tabs: null, Page: CodeAnalysis },
  "Security Analysis": { href: "/security-analysis", tabs: null, Page: SecurityAnalysis },
  "Performance Analysis": { href: "/performance-analysis", tabs: null, Page: Performance },
  "DevOps": { href: "/devops", tabs: null, Page: DevOps },
} as const;

export type Section = keyof typeof SECTIONS;

/** One project's page in a section: its header, the section's tabs, and only its rows. */
export function ProjectSection({ id, title }: { id: number; title: Section }) {
  const { href, tabs, Page } = SECTIONS[title];
  const { data, error } = useWorkspace();
  const [tab, setTab] = useState<string>(tabs?.[0][0] ?? "");
  const project = data?.projects.find((p) => p.id === id);
  if (!project) return <Waiting title={title} error={data ? "That project does not exist." : error} />;
  return (
    <ProjectScope.Provider value={id}>
      <FrameTop.Provider
        value={
          <>
            <ProjectHeader project={project} section={title} href={href} />
            {tabs && <Tabs tabs={tabs} active={tab} onChange={setTab} />}
          </>
        }
      >
        <Page tab={tab} />
      </FrameTop.Provider>
    </ProjectScope.Provider>
  );
}
