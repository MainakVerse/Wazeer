"use client";

import Link from "next/link";
import { useState } from "react";
import { Chip, Frame, Intro } from "@/components/analysis/Frame";
import { Generated } from "@/components/intake/Generated";
import { useJobs } from "@/components/intake/useJobs";
import { CHECK } from "@/components/layout/Notifications";
import { send } from "@/components/workspace/useWorkspace";
import { documentsFor } from "@/lib/documents";
import type { IntakeDocument } from "@/types/intake";

const FILTERS = ["All", "Ready", "Not Generated"] as const;

export function DeliveryDocuments({ intakeId, documents }: { intakeId: number; documents: IntakeDocument[] }) {
  const running = useJobs(intakeId);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const working = starting || running.some((n) => n.type === "documents");
  const list = documentsFor("delivery");
  const passes = (kind: string, by: (typeof FILTERS)[number]) => by === "All" || documents.some((d) => d.kind === kind && d.readyId) === (by === "Ready");
  const show = (kind: string) => passes(kind, filter) && list.some((d) => d.kind === kind && d.label.toLowerCase().includes(search.trim().toLowerCase()));
  const generate = async (kinds: string[], prompt?: string) => {
    setStarting(true);
    setError((await send(`/api/intakes/${intakeId}/jobs`, "POST", { type: "documents", kinds, prompt })) ?? "");
    window.dispatchEvent(new Event(CHECK));
    setStarting(false);
  };
  return (
    <Frame title="Project Management">
      <Intro text="Documents for running the project." placeholder="Search documents..." query={search} onQuery={setSearch} action="Generate All" onAction={working ? undefined : () => void generate(list.map((d) => d.kind))}>
        <div className="mr-auto flex flex-wrap gap-3">
          {FILTERS.map((name) => <Chip key={name} on={filter === name} onClick={() => setFilter(name)}>{name} ({list.filter((d) => passes(d.kind, name)).length})</Chip>)}
        </div>
        <Link href={`/intake/${intakeId}`} className="text-[15px] font-bold text-[#0a3df5] underline">Intake documents</Link>
      </Intro>
      {error && <p role="alert" className="text-[14px] font-bold text-[#c00d1e]">{error}</p>}
      <Generated stage="delivery" intakeId={intakeId} documents={documents} error={error} working={working} show={show} onGenerate={(kinds, prompt) => void generate(kinds, prompt)} />
    </Frame>
  );
}
