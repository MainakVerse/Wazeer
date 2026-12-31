"use client";

import { FileSpreadsheet, ListChecks, Printer } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Frame } from "@/components/analysis/Frame";
import { SECONDARY } from "@/components/clients/shared";
import { Card, Export } from "@/components/workspace/Panels";
import { day, today } from "@/lib/figures";
import { escapeHtml, printHtml, tableHtml } from "@/lib/print";
import { REPORTS } from "@/lib/reports";
import type { Workspace } from "@/types/workspace";

const DATE = "h-9 rounded-lg border border-[#d5def5] bg-white px-2 text-[13px] font-medium";

/** Choose a report and dates, read it here, then print it or take it as CSV. */
export function Reports({ section, data, aside }: { section: keyof typeof REPORTS & ("Finance" | "Legal" | "Code Analysis" | "Security Analysis" | "Performance Analysis" | "DevOps"); data: Workspace; aside?: ReactNode }) {
  const types = REPORTS[section];
  const [picked, setPicked] = useState(0);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const type = types[picked];
  const { head, rows, summary } = type.build(data, from, to);
  const scope = data.projects.length === 1 ? `${data.projects[0].name} – ${data.projects[0].client}` : "All projects";
  const period = from || to ? `${from ? day(from) : "Start"} to ${to ? day(to) : "today"}` : "All dates";

  return (
    <Frame title={section}>
      <div className={`grid min-h-[520px] flex-1 gap-3 ${aside ? "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,2.2fr)_minmax(0,1.2fr)]" : "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,3fr)]"}`}>
        <Card title="Report type" icon={ListChecks}>
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto">
            {types.map((t, i) => (
              <button key={t.name} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)} className={`cursor-pointer rounded-xl border p-3 text-left ${i === picked ? "border-[#0a3df5] bg-[#eef3fe]" : "border-[#e0e6f8] hover:bg-[#f8faff]"}`}>
                <span className="block text-[14px] font-bold">{t.name}</span>
                <span className="block text-[11px] font-medium">{t.about}</span>
              </button>
            ))}
          </div>
        </Card>
        <Card title={type.name} icon={FileSpreadsheet}
          extra={<span className="flex gap-2">
            <Export name={`${type.name.toLowerCase().replaceAll(" ", "-")}-${today()}`} rows={[head, ...rows]} />
            <button type="button" className={SECONDARY} onClick={() => printHtml(type.name, `<h1>${escapeHtml(type.name)}</h1><p>${escapeHtml(`${scope} · ${period} · Generated ${day(today())}`)}</p>${tableHtml(["Summary", ""], summary)}${tableHtml(head, rows)}`)}><Printer size={16} aria-hidden /> Print / PDF</button>
          </span>}>
          <div className="flex shrink-0 flex-wrap items-center gap-2 text-[13px] font-bold">
            <label>From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={DATE} /></label>
            <label>To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={DATE} /></label>
            <span className="ml-auto font-medium">{scope}</span>
          </div>
          <dl className="flex shrink-0 flex-wrap gap-x-6 gap-y-1 rounded-xl bg-[#f6f8ff] p-3">
            {summary.map(([k, v]) => <div key={k}><dt className="text-[11px] font-medium">{k}</dt><dd className="text-[14px] font-bold tabular-nums">{v}</dd></div>)}
          </dl>
          <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-[#e4e9f8]">
            <table aria-label={type.name} className="w-full whitespace-nowrap text-left text-[13px] font-medium">
              <thead className="sticky top-0 bg-[#04277c] text-white"><tr>{head.map((h) => <th key={h} scope="col" className="h-9 px-2 font-bold">{h}</th>)}</tr></thead>
              <tbody>
                {rows.map((row, i) => <tr key={i} className="border-t border-[#e4e9f8]">{row.map((c, j) => <td key={j} className="px-2 py-1.5 tabular-nums">{typeof c === "number" ? new Intl.NumberFormat("en-IN").format(c) : c}</td>)}</tr>)}
              </tbody>
            </table>
            {!rows.length && <p role="status" className="p-6 text-center text-[13px] font-medium">Nothing in this period.</p>}
          </div>
        </Card>
        {aside}
      </div>
    </Frame>
  );
}
