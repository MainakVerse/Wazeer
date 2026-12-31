"use client";

import { CircleAlert, CircleCheck, Gauge, Info, ScanSearch } from "lucide-react";
import { Stats } from "@/components/board/Board";
import { RecordsBoard } from "@/components/workspace/RecordsBoard";
import { useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { sum } from "@/lib/figures";

export function CodeAnalysis() {
  const { data, error, reload } = useWorkspace();
  if (!data) return <Waiting title="Code Analysis" error={error} />;
  const scans = data.records.filter((r) => r.kind === "codeScan");
  const total = (key: string) => String(sum(scans, (s) => Number(s.data[key])));
  return (
    <RecordsBoard title="Code Analysis" kind="codeScan" data={data} reload={reload} subtitle="Analyze code quality, security, and maintainability across projects." searchHint="Search projects, repositories or scans..." noun="analyses" action="New Analysis" tabs={["In Progress", "On Hold", "Completed"]}
      between={<Stats stats={[
        [ScanSearch, String(scans.length), "Analyses", "", "#0b47e8", "#e3edff"],
        [CircleAlert, total("critical"), "Critical Issues", "", "#c00d1e", "#fdecee"],
        [CircleAlert, total("medium"), "Medium Issues", "", "#b45f00", "#fff3e2"],
        [Info, total("low"), "Low Issues", "", "#4a22d4", "#eeeafd"],
        [scans.length ? Gauge : CircleCheck, scans.length ? `${Math.round(sum(scans, (s) => Number(s.data.score)) / scans.length)}%` : "—", "Avg. Quality Score", "", "#0a7a1f", "#e6f5e8"],
      ]} />} />
  );
}
