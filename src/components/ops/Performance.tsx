"use client";

import { ArrowLeftRight, Calendar, Gauge, Server, Timer, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { Picker, Stats } from "@/components/board/Board";
import { RecordsBoard } from "@/components/workspace/RecordsBoard";
import { useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { sum } from "@/lib/figures";
import { PERIODS, since } from "./period";

export function Performance() {
  const { data, error, reload } = useWorkspace();
  const [period, setPeriod] = useState("");
  if (!data) return <Waiting title="Performance Analysis" error={error} />;
  const from = since(period);
  const records = data.records.filter((r) => r.kind !== "component" || String(r.data.date) >= from);
  const rows = records.filter((r) => r.kind === "component");
  const total = (key: string) => sum(rows, (r) => Number(r.data[key]));
  const average = (key: string, digits: number, unit: string) => (rows.length ? `${(total(key) / rows.length).toFixed(digits)}${unit}` : "—");
  return (
    <RecordsBoard title="Performance Analysis" kind="component" data={{ ...data, records }} reload={reload} subtitle="Analyze application, API and infrastructure performance to find bottlenecks." searchHint="Search projects, services or endpoints..." noun="components" action="New Analysis" tabs={["Healthy", "At Risk", "Degraded"]}
      filters={<Picker icon={Calendar} label="Period" all="All Time" options={PERIODS} value={period} onChange={setPeriod} />}
      between={<Stats stats={[
        [Gauge, average("availability", 2, "%"), "Availability", "", "#0b47e8", "#e3edff"],
        [Timer, average("response", 0, " ms"), "Avg. Response Time", "", "#b45f00", "#fff3e2"],
        [ArrowLeftRight, rows.length ? `${new Intl.NumberFormat("en-IN").format(total("throughput"))} req/s` : "—", "Throughput", "", "#0a7a1f", "#e6f5e8"],
        [TriangleAlert, average("errors", 2, "%"), "Error Rate", "", "#c00d1e", "#fdecee"],
        [Server, String(rows.length), "Components", "", "#4a22d4", "#eeeafd"],
      ]} />} />
  );
}
