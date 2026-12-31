"use client";

import { Mic, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PANEL } from "@/components/analysis/Frame";
import { day } from "@/components/clients/shared";
import type { Meeting } from "@/types/intake";

function Lines({ intakeId, meeting, active }: { intakeId: number; meeting: Meeting; active: string }) {
  const [search, setSearch] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const shown = meeting.transcript.filter((l) => `${l.speaker} ${l.text}`.toLowerCase().includes(search.trim().toLowerCase()));
  useEffect(() => {
    if (active) list.current?.querySelector(`[data-at="${CSS.escape(active)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);
  return (
    <section className={`${PANEL} flex min-h-0 flex-col gap-2 p-4`}>
      <h3 className="shrink-0 text-[17px] font-bold">{meeting.title}</h3>
      {meeting.fileId && meeting.duration && <audio controls preload="none" src={`/api/intakes/${intakeId}/files/${meeting.fileId}`} className="h-10 w-full shrink-0" />}
      <label className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-[#d5def5] px-3">
        <Search size={17} aria-hidden />
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search in transcript..." aria-label="Search in transcript" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
      </label>
      <ul ref={list} className="min-h-0 flex-1 overflow-auto">
        {shown.map((line, i) => (
          <li key={i} data-at={line.at} className={`flex gap-3 rounded-lg p-1.5 ${active === line.at ? "bg-[#fff3cf]" : ""}`}>
            <span className="w-11 shrink-0 text-[12px] font-medium tabular-nums text-[#4a567f]">{line.at}</span>
            <p className="min-w-0 text-[13px] font-medium"><b>{line.speaker}:</b> {line.text}</p>
          </li>
        ))}
        {!shown.length && <li className="py-3 text-center text-[13px]">No lines match.</li>}
      </ul>
    </section>
  );
}

/** The Transcripts tab: pick a meeting, read what was said. */
export function Transcripts({ intakeId, meetings, selected, onSelect, active }: {
  intakeId: number; meetings: Meeting[]; selected: number; onSelect: (id: number) => void; active: string;
}) {
  const meeting = meetings.find((m) => m.id === selected) ?? meetings.at(-1);
  if (!meeting) return <p className="p-6 text-center text-[13px] font-medium">No transcripts yet. Record or upload a meeting.</p>;
  return (
    <div role="tabpanel" aria-label="Transcripts" className="grid min-h-0 flex-1 gap-3 md:grid-cols-[320px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)]">
      <ul className={`${PANEL} flex min-h-0 flex-col gap-2 overflow-auto p-3`}>
        {meetings.map((m) => (
          <li key={m.id}>
            <button type="button" aria-current={m.id === meeting.id} onClick={() => onSelect(m.id)} className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left ${m.id === meeting.id ? "border-[#0a3df5] bg-[#e4eefe]" : "border-[#e0e6f8] hover:bg-[#eef3fe]"}`}>
              <Mic size={18} className="shrink-0 text-[#0a3df5]" aria-hidden />
              <span className="min-w-0">
                <span className="block break-words text-[13px] font-bold">{m.title}</span>
                <span className="block text-[12px] font-medium text-[#4a567f]">{day(m.date)}{m.duration && ` · ${m.duration}`}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {/* Keyed so that a search does not follow to another meeting. */}
      <Lines key={meeting.id} intakeId={intakeId} meeting={meeting} active={active} />
    </div>
  );
}
