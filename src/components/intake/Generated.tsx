"use client";

import { Download, Eye, FileSpreadsheet, FileText, LoaderCircle, Presentation, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";
import { PANEL } from "@/components/analysis/Frame";
import { day, IconButton, PRIMARY, SECONDARY } from "@/components/clients/shared";
import { DocumentViewer } from "@/components/intake/DocumentViewer";
import { documentsFor, type Stage } from "@/lib/documents";
import type { IntakeDocument } from "@/types/intake";

const ICONS = { pdf: FileText, pptx: Presentation, csv: FileSpreadsheet };

/** The Documents section: pick some or all, and the agent writes them. Each can be opened and written again. */
export function Generated({ stage, intakeId, documents, working, error, onGenerate, show }: {
  /** Narrows the list, as for a search. */
  show?: (kind: string) => boolean;
  stage: Stage; intakeId: number; documents: IntakeDocument[]; working: boolean; error: string; onGenerate: (kinds: string[], prompt?: string) => void;
}) {
  const list = documentsFor(stage).filter((d) => !show || show(d.kind));
  const [chosen, setChosen] = useState<string[]>([]);
  const toggle = (kind: string) => setChosen((all) => (all.includes(kind) ? all.filter((k) => k !== kind) : [...all, kind]));
  const every = chosen.length === list.length;
  const [open, setOpen] = useState("");
  const opened = list.find((d) => d.kind === open);
  const version = documents.find((d) => d.kind === open);
  return (
    <div role="tabpanel" aria-label="Documents" className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <button type="button" onClick={() => setChosen(every ? [] : list.map((d) => d.kind))} className={SECONDARY}>{every ? "Clear selection" : "Select all"}</button>
        <p className="mr-auto text-[13px] font-medium">{chosen.length} selected</p>
        <button type="button" disabled={working || !chosen.length} onClick={() => { onGenerate(chosen); setChosen([]); }} className={PRIMARY}>
          {working ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <Sparkles size={18} aria-hidden />}
          {working ? "Generating…" : every ? "Generate all" : "Generate selected"}
        </button>
      </div>
      <ul className="grid min-h-0 flex-1 auto-rows-min gap-3 overflow-auto sm:grid-cols-2 xl:grid-cols-3">
        {list.map(({ kind, label, format }) => {
          const made = documents.find((d) => d.kind === kind);
          const Icon = ICONS[format];
          return (
            <li key={kind} className={`${PANEL} flex items-center gap-3 p-3`}>
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input type="checkbox" checked={chosen.includes(kind)} onChange={() => toggle(kind)} className="h-4 w-4 accent-[#0a3df5]" />
                <Icon size={22} className="shrink-0 text-[#0a3df5]" aria-hidden />
                <span className="min-w-0">
                  <span className="block text-[13px] font-bold">{label}</span>
                  <span className="block text-[12px] font-medium text-[#4a567f]">
                    {format.toUpperCase()} · {!made ? "Not generated" : made.status === "ready" ? `Ready, ${day(made.date)}` : made.status === "failed" ? "Failed, try again" : "Writing…"}
                  </span>
                </span>
              </label>
              {made?.status === "pending" && <LoaderCircle size={18} className="animate-spin text-[#0a3df5]" aria-hidden />}
              {made?.readyId && (
                <>
                  <IconButton icon={Eye} label={`Open ${label}`} onClick={() => setOpen(kind)} />
                  <IconButton icon={RefreshCw} label={`Regenerate ${label}`} disabled={working} onClick={() => onGenerate([kind])} />
                  <a href={`/api/intakes/${intakeId}/documents/${made.readyId}`} download aria-label={`Download ${label}`} title="Download" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e0e6f8] text-[#0a3df5] hover:bg-[#eef3fe]"><Download size={17} aria-hidden /></a>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {opened && version?.readyId && (
        <DocumentViewer
          key={opened.kind}
          url={`/api/intakes/${intakeId}/documents/${version.readyId}`}
          label={opened.label}
          format={opened.format}
          working={working}
          error={version.status === "failed" ? "The new version could not be written. This is the previous one." : error}
          onRegenerate={(prompt) => onGenerate([opened.kind], prompt)}
          onClose={() => setOpen("")}
        />
      )}
    </div>
  );
}
