"use client";

import { ChevronLeft, ChevronRight, Download, Sparkles, Trash2, type LucideIcon } from "lucide-react";
import { useContext, useState, type ReactNode } from "react";
import { PANEL } from "@/components/analysis/Frame";
import { day } from "@/lib/figures";
import type { Workspace } from "@/types/workspace";
import { ProjectScope, send } from "./useWorkspace";

export function Card({ title, icon: Icon, className = "", extra, children }: { title: string; icon: LucideIcon; className?: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <section className={`${PANEL} flex min-h-0 min-w-0 flex-col gap-2 p-4 ${className}`}>
      <div className="flex shrink-0 items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[17px] font-bold"><Icon size={22} aria-hidden />{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

/** A plain table inside a card; the first column is text and the rest are figures. Pages instead of scrolling. */
export function MiniTable({ label, head, rows, size }: { label: string; head: readonly string[]; rows: readonly (readonly ReactNode[])[]; size: number }) {
  const [requested, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(requested, pages - 1);
  return (
    <div className="min-h-0 flex-1">
      <table aria-label={label} className="w-full whitespace-nowrap text-[13px] font-medium">
        <thead className="text-[#3a477f]">
          <tr>{head.map((h) => <th key={h} scope="col" className="border-b border-[#e4e9f8] px-2 py-1 text-right font-bold first:text-left">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.slice(page * size, (page + 1) * size).map((row, i) => (
            <tr key={i} className="border-b border-[#eef1fb]">
              {row.map((cell, j) => <td key={j} className="px-2 py-1 text-right tabular-nums first:text-left first:font-bold">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-4 text-center text-[13px]">Nothing here yet.</p>}
      {pages > 1 && (
        <nav aria-label={`${label} pages`} className="flex h-7 items-center justify-end gap-2 text-[12px] font-bold">
          <button type="button" aria-label="Previous page" disabled={!page} onClick={() => setPage(page - 1)} className="cursor-pointer rounded p-1 disabled:opacity-30"><ChevronLeft size={16} aria-hidden /></button>
          {page + 1} of {pages}
          <button type="button" aria-label="Next page" disabled={page === pages - 1} onClick={() => setPage(page + 1)} className="cursor-pointer rounded p-1 disabled:opacity-30"><ChevronRight size={16} aria-hidden /></button>
        </nav>
      )}
    </div>
  );
}

export function Export({ name, rows }: { name: string; rows: readonly (readonly (string | number)[])[] }) {
  const download = () => {
    // A leading = + - or @ would run as a formula when the file is opened in a spreadsheet.
    const csv = rows.map((row) => row.map((v) => `"${String(v).replace(/^(?=[=+\-@])(?!-?\d)/, "'").replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([`\ufeff${csv}`], { type: "text/csv" }));
    link.download = `${name}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return <button type="button" onClick={download} className="flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[#d5def5] px-3 text-[13px] font-bold hover:bg-[#eef3fe]"><Download size={16} aria-hidden />CSV</button>;
}

/** Asks the AI about the current figures, and keeps what it wrote. */
export function AiPanel({ scope, data, reload, className = "" }: { scope: "finance" | "forecast" | "legal"; data: Workspace; reload: () => Promise<void>; className?: string }) {
  // The report is written from every project's figures, also when it is opened from one project.
  const scoped = useContext(ProjectScope) !== null;
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState(0);
  const reports = data.records.filter((r) => r.kind === "report" && r.data.scope === scope).reverse();
  const report = reports.find((r) => r.id === picked) ?? reports[0];

  return (
    <Card title={scoped ? "AI Report (all projects)" : "AI Report"} icon={Sparkles} className={className}>
      <form
        className="flex shrink-0 gap-2"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError("");
          const failed = await send("/api/ai", "POST", { scope, question });
          if (failed) setError(failed);
          else {
            await reload();
            setPicked(0);
            setQuestion("");
          }
          setBusy(false);
        }}
      >
        <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={500} aria-label="Question for the AI" placeholder="Ask a question, or leave empty for a review" className="h-10 min-w-0 flex-1 rounded-lg border border-[#d5def5] px-3 text-[13px] font-medium outline-none focus:border-[#0a3df5]" />
        <button type="submit" disabled={busy} className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#0a3df5] px-4 text-[14px] font-bold text-white hover:brightness-110 disabled:opacity-60"><Sparkles size={16} aria-hidden />{busy ? "Writing…" : "Generate"}</button>
      </form>
      {error && <p role="alert" className="shrink-0 text-[13px] font-bold text-[#c00d1e]">{error}</p>}
      {report ? (
        <>
          <div className="flex shrink-0 items-center gap-2">
            <select aria-label="Earlier reports" value={report.id} onChange={(e) => setPicked(Number(e.target.value))} className="h-9 min-w-0 flex-1 cursor-pointer rounded-lg border border-[#d5def5] bg-white px-2 text-[13px] font-bold">
              {reports.map((r) => <option key={r.id} value={r.id}>{r.data.title} – {day(String(r.data.at))}</option>)}
            </select>
            <button type="button" aria-label="Delete report" title="Delete report" onClick={async () => { if (window.confirm("Delete this report?")) { setError((await send(`/api/records/${report.id}`, "DELETE")) ?? ""); await reload(); } }} className="cursor-pointer rounded-lg p-2 text-[#c00d1e] hover:bg-[#fdecee]"><Trash2 size={17} aria-hidden /></button>
          </div>
          <p aria-live="polite" className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap rounded-xl bg-[#f6f8ff] p-3 text-[13.5px] leading-relaxed">{report.data.body}</p>
        </>
      ) : (
        <p className="p-4 text-center text-[13px] font-medium">No report yet. Generate one from the current figures.</p>
      )}
    </Card>
  );
}
