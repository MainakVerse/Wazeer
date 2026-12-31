"use client";

import { CircleAlert, Flag, Info, Layers, ShieldCheck, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Picker, Stats } from "@/components/board/Board";
import { RecordsBoard } from "@/components/workspace/RecordsBoard";
import { useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { KINDS } from "@/lib/records";

export function SecurityAnalysis() {
  const { data, error, reload } = useWorkspace();
  const [type, setType] = useState("");
  if (!data) return <Waiting title="Security Analysis" error={error} />;
  const records = data.records.filter((r) => r.kind !== "finding" || !type || r.data.type === type);
  const findings = records.filter((r) => r.kind === "finding");
  const count = (severity: string) => String(findings.filter((f) => f.data.severity === severity).length);
  return (
    <RecordsBoard title="Security Analysis" kind="finding" data={{ ...data, records }} reload={reload} subtitle="Triage and track security risks across code, dependencies and configurations." searchHint="Search by issue, file, CVE or component..." noun="issues" action="New Finding" tabs={["Open", "In Progress", "Resolved"]}
      filters={<Picker icon={Layers} label="Source" all="All Sources" options={KINDS.finding.find((f) => f.key === "type")?.options ?? []} value={type} onChange={setType} />}
      between={<Stats stats={[
        [ShieldCheck, String(findings.length), "Total Issues", "", "#0b47e8", "#e3edff"],
        [TriangleAlert, count("Critical"), "Critical", "", "#c00d1e", "#fdecee"],
        [CircleAlert, count("High"), "High", "", "#b45f00", "#fff3e2"],
        [Flag, count("Medium"), "Medium", "", "#4a22d4", "#eeeafd"],
        [Info, count("Low"), "Low", "", "#0a7a1f", "#e6f5e8"],
      ]} />} />
  );
}
