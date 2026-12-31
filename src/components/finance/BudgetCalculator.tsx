"use client";

import { Calculator, Download, Plus, Printer, Save, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { Frame } from "@/components/analysis/Frame";
import { PRIMARY, SECONDARY } from "@/components/clients/shared";
import { Card, Export } from "@/components/workspace/Panels";
import { send } from "@/components/workspace/useWorkspace";
import { rupees } from "@/lib/figures";
import { escapeHtml, printHtml, tableHtml } from "@/lib/print";
import { CATEGORIES, contents, evaluate, totals, type Budget, type BudgetLine } from "@/lib/sheets";
import type { Project, Workspace } from "@/types/workspace";

const INPUT = "h-9 w-full min-w-0 rounded-md border border-transparent bg-transparent px-2 text-[13px] font-medium outline-none hover:border-[#d5def5] focus:border-[#0a3df5] focus:bg-white";
const BOX = "w-full rounded-lg border border-[#d5def5] p-2 text-[13px] font-medium outline-none focus:border-[#0a3df5]";
const COLUMNS = [["phase", "Phase", "w-[13%]"], ["item", "Work item", "w-[27%]"], ["category", "Category", "w-[13%]"], ["qty", "Qty", "w-[9%]"], ["unit", "Unit", "w-[9%]"], ["rate", "Rate (₹)", "w-[11%]"]] as const;
const RATES = [["contingency", "Contingency %"], ["overhead", "Overhead %"], ["margin", "Target margin %"], ["gst", "GST %"]] as const;
const EMPTY: BudgetLine = { phase: "", item: "", category: "People", qty: "0", unit: "hours", rate: "0" };

export function BudgetCalculator({ project, data, reload }: { project: Project; data: Workspace; reload: () => Promise<void> }) {
  const saved = data.records.filter((r) => r.kind === "budget" && r.projectId === project.id);
  const latest = saved.at(-1);
  const blank: Budget = { title: `${project.name} budget`, scope: "", lines: [EMPTY], contingency: 10, overhead: 12, margin: 25, gst: 18 };
  const [id, setId] = useState(latest?.id ?? 0);
  const [budget, setBudget] = useState<Budget>(latest ? contents<Budget>(latest) : blank);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const sheet = totals(budget);

  const change = (patch: Partial<Budget>) => { setBudget((b) => ({ ...b, ...patch })); setMessage(""); };
  const edit = (row: number, key: keyof BudgetLine, value: string) => change({ lines: budget.lines.map((l, i) => (i === row ? { ...l, [key]: value } : l)) });
  const open = (next: number) => {
    const found = saved.find((r) => r.id === next);
    setId(next);
    setBudget(found ? contents<Budget>(found) : blank);
    setQuestions([]);
    setNotes("");
    setMessage("");
  };

  const analyse = async () => {
    setBusy("ai");
    setMessage("");
    const response = await fetch("/api/assist", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ mode: "budget", projectId: project.id, scope: budget.scope, answers: questions.map((q, i) => (answers[i] ? `${q} ${answers[i]}` : "")).filter(Boolean).join("\n") }),
    }).catch(() => null);
    const reply = (await response?.json().catch(() => null)) as { lines?: BudgetLine[]; questions?: string[]; notes?: string; error?: string } | null;
    if (response?.ok && reply?.lines) {
      change({ lines: reply.lines });
      setQuestions(reply.questions ?? []);
      setAnswers([]);
      setNotes(reply.notes ?? "");
    } else setMessage(reply?.error ?? "Could not reach the server.");
    setBusy("");
  };

  const save = async () => {
    setBusy("save");
    const response = await fetch("/api/sheets", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind: "budget", id: id || undefined, projectId: project.id, data: budget }) }).catch(() => null);
    const reply = (await response?.json().catch(() => null)) as { id?: number; error?: string } | null;
    if (response?.ok && reply?.id) {
      setId(reply.id);
      await reload();
      setMessage("Saved.");
    } else setMessage(reply?.error ?? "Could not save.");
    setBusy("");
  };

  const head = ["#", ...COLUMNS.map((c) => c[1]), "Amount (₹)"];
  const rows = budget.lines.map((l, i) => [i + 1, l.phase, l.item, l.category, evaluate(l.qty, sheet.amounts), l.unit, evaluate(l.rate, sheet.amounts), Math.round(sheet.amounts[i] || 0)]);
  const summary = [["Direct cost", sheet.direct], ["Contingency", sheet.contingency], ["Overhead", sheet.overhead], ["Total cost", sheet.cost], ["Margin", sheet.margin], ["Price before GST", sheet.price], ["GST", sheet.gst], ["Price with GST", sheet.total]] as const;
  const broken = sheet.amounts.some((a) => !Number.isFinite(a));

  return (
    <Frame title="Finance">
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <select aria-label="Saved budgets" value={id} onChange={(e) => open(Number(e.target.value))} className="h-10 cursor-pointer rounded-lg border border-[#d5def5] bg-white px-2 text-[13px] font-bold">
          <option value={0}>New budget</option>
          {saved.map((r) => <option key={r.id} value={r.id}>{String(r.data.title)}</option>)}
        </select>
        <input aria-label="Budget title" value={budget.title} maxLength={200} onChange={(e) => change({ title: e.target.value })} className={`${BOX} mr-auto h-10 max-w-[360px]`} />
        <span role="status" className="text-[13px] font-bold">{message}</span>
        {!!id && <button type="button" className={SECONDARY} onClick={async () => { if (!window.confirm(`Delete "${budget.title}"?`)) return; const failed = await send(`/api/sheets?id=${id}`, "DELETE"); if (failed) return setMessage(failed); await reload(); setId(0); setBudget(blank); }}><Trash2 size={16} aria-hidden /> Delete</button>}
        <Export name={`budget-${project.code}`} rows={[head, ...rows, ...summary.map(([k, v]) => ["", "", k, "", "", "", "", Math.round(v)])]} />
        <button type="button" className={SECONDARY} onClick={() => printHtml(budget.title, `<h1>${escapeHtml(budget.title)}</h1><p>${escapeHtml(project.client)} · ${escapeHtml(project.code)}</p>${tableHtml(head, rows)}${tableHtml(["Summary", "Amount"], summary.map(([k, v]) => [k, rupees(v)]))}`)}><Printer size={16} aria-hidden /> Print</button>
        <button type="button" onClick={save} disabled={!!busy} className={PRIMARY}><Save size={16} aria-hidden /> {busy === "save" ? "Saving…" : "Save"}</button>
      </div>

      <div className="grid min-h-[520px] flex-1 gap-3 lg:grid-cols-[minmax(0,2.6fr)_minmax(0,1fr)]">
        <Card title="Budget sheet" icon={Calculator} extra={<button type="button" className={SECONDARY} onClick={() => change({ lines: [...budget.lines, EMPTY] })}><Plus size={16} aria-hidden /> Add row</button>}>
          <p className="shrink-0 text-[11px] font-medium">Qty and Rate accept formulas: =8*22, or =R1*10% to use the amount of row 1.</p>
          <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-[#e4e9f8]">
            <table aria-label="Budget sheet" className="w-full min-w-[760px] table-fixed text-[13px] font-medium">
              <thead className="sticky top-0 bg-[#04277c] text-left text-white">
                <tr>
                  <th scope="col" className="h-9 w-9 px-2">#</th>
                  {COLUMNS.map(([key, label, width]) => <th key={key} scope="col" className={`${width} px-2`}>{label}</th>)}
                  <th scope="col" className="w-[13%] px-2 text-right">Amount</th>
                  <th scope="col" className="w-10"><span className="sr-only">Remove</span></th>
                </tr>
              </thead>
              <tbody>
                {budget.lines.map((line, row) => (
                  <tr key={row} className="border-t border-[#e4e9f8]">
                    <td className="px-2 font-bold">{row + 1}</td>
                    {COLUMNS.map(([key, label]) => (
                      <td key={key}>
                        {key === "category" ? (
                          <select aria-label={`${label}, row ${row + 1}`} value={line[key]} onChange={(e) => edit(row, key, e.target.value)} className={INPUT}>
                            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                          </select>
                        ) : (
                          <input aria-label={`${label}, row ${row + 1}`} title={line[key]} value={line[key]} onChange={(e) => edit(row, key, e.target.value)} className={`${INPUT} ${key === "qty" || key === "rate" ? "text-right tabular-nums" : ""}`} />
                        )}
                      </td>
                    ))}
                    <td className={`px-2 text-right font-bold tabular-nums ${Number.isFinite(sheet.amounts[row]) ? "" : "text-[#c00d1e]"}`}>{Number.isFinite(sheet.amounts[row]) ? rupees(sheet.amounts[row]) : "Check formula"}</td>
                    <td><button type="button" aria-label={`Remove row ${row + 1}`} disabled={budget.lines.length === 1} onClick={() => change({ lines: budget.lines.filter((_, i) => i !== row) })} className="cursor-pointer rounded p-1 text-[#c00d1e] hover:bg-[#fdecee] disabled:opacity-30"><Trash2 size={15} aria-hidden /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {broken && <p role="alert" className="shrink-0 text-[13px] font-bold text-[#c00d1e]">A formula cannot be read. That row is left out of the totals.</p>}
          <div className="grid shrink-0 grid-cols-4 gap-2">
            {RATES.map(([key, label]) => (
              <label key={key} className="text-[11px] font-bold">{label}
                <input type="number" min={0} max={key === "margin" ? 95 : 100} value={budget[key]} onChange={(e) => change({ [key]: Math.min(key === "margin" ? 95 : 100, Math.max(0, Number(e.target.value))) })} className={BOX} />
              </label>
            ))}
          </div>
          <dl className="grid shrink-0 grid-cols-4 gap-2 rounded-xl bg-[#f6f8ff] p-3">
            {summary.map(([label, value]) => (
              <div key={label}><dt className="text-[11px] font-medium">{label}</dt><dd className="text-[14px] font-bold tabular-nums">{rupees(value)}</dd></div>
            ))}
          </dl>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 text-[13px] font-medium">
            <p>Agreed project value: <b>{rupees(project.value)}</b>{project.value > 0 && <> · margin at that value <b className={project.value < sheet.cost ? "text-[#c00d1e]" : ""}>{(((project.value - sheet.cost) / project.value) * 100).toFixed(1)}%</b></>}</p>
            <button type="button" className={SECONDARY} disabled={!sheet.price} onClick={async () => {
              if (!window.confirm(`Set the project value to ${rupees(sheet.price)} (before GST)?`)) return;
              const failed = await send(`/api/projects/${project.id}`, "PATCH", { name: project.name, value: Math.round(sheet.price), status: project.status });
              setMessage(failed ?? "Project value updated.");
              if (!failed) await reload();
            }}>Use as project value</button>
          </div>
        </Card>

        <Card title="AI scope analysis" icon={Sparkles}>
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto">
            <textarea aria-label="Project scope" value={budget.scope} maxLength={6000} rows={8} onChange={(e) => change({ scope: e.target.value })} placeholder="Describe the scope: deliverables, users, integrations, timeline, team…" className={`${BOX} shrink-0`} />
            {questions.map((q, i) => (
              <label key={q} className="shrink-0 text-[13px] font-bold">{q}
                <input value={answers[i] ?? ""} onChange={(e) => setAnswers((a) => Object.assign([...a], { [i]: e.target.value }))} placeholder="Your answer (optional)" className={BOX} />
              </label>
            ))}
            <button type="button" onClick={analyse} disabled={!!busy || !budget.scope.trim()} className={`${PRIMARY} shrink-0 justify-center`}><Sparkles size={16} aria-hidden /> {busy === "ai" ? "Analysing…" : questions.length ? "Re-estimate with my answers" : "Analyse scope and estimate"}</button>
            {notes && <p className="whitespace-pre-wrap rounded-xl bg-[#f6f8ff] p-3 text-[13px] font-medium">{notes}</p>}
            <p className="text-[11px] font-medium">The estimate replaces the rows on the sheet. Nothing is kept until you press Save. <Download size={11} className="inline" aria-hidden /> CSV downloads the sheet.</p>
          </div>
        </Card>
      </div>
    </Frame>
  );
}
