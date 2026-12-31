"use client";

import { Download, FilePen, LibraryBig, Printer, Save, Search, Sparkles, Trash2 } from "lucide-react";
import { useState } from "react";
import { Frame } from "@/components/analysis/Frame";
import { PRIMARY, SECONDARY } from "@/components/clients/shared";
import { Card } from "@/components/workspace/Panels";
import { send } from "@/components/workspace/useWorkspace";
import { day, today } from "@/lib/figures";
import { fill, FIELDS, TEMPLATES, type Values } from "@/lib/legal-templates";
import { downloadWord, escapeHtml, printHtml } from "@/lib/print";
import { contents, type Draft } from "@/lib/sheets";
import type { Project, Workspace } from "@/types/workspace";

const BOX = "w-full rounded-lg border border-[#d5def5] px-2 text-[13px] font-medium outline-none focus:border-[#0a3df5]";

export function Drafting({ project, data, reload }: { project: Project; data: Workspace; reload: () => Promise<void> }) {
  const saved = data.records.filter((r) => r.kind === "draft" && r.projectId === project.id).reverse();
  const main = data.records.find((r) => r.kind === "contract" && r.projectId === project.id && !["NDA", "DPA"].includes(String(r.data.type)));
  const [values, setValues] = useState<Values>({
    firm: "Wazeer", client: project.client, project: project.name, date: day(today()),
    value: project.value ? new Intl.NumberFormat("en-IN").format(project.value) : "",
    start: main ? day(String(main.data.start)) : "", end: main ? day(String(main.data.end)) : "", city: "Kolkata",
  });
  const [query, setQuery] = useState("");
  const [template, setTemplate] = useState(TEMPLATES[0].id);
  const [id, setId] = useState(0);
  const [title, setTitle] = useState(`${TEMPLATES[0].name} – ${project.name}`);
  // Null while the text still follows the form; a string once it has been edited by hand or by AI.
  const [edited, setEdited] = useState<string | null>(null);
  const [status, setStatus] = useState<Draft["status"]>("Draft");
  const [instruction, setInstruction] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");

  const chosen = TEMPLATES.find((t) => t.id === template) ?? TEMPLATES[0];
  const body = edited ?? fill(chosen.body, values);
  const blanks = (body.match(/\[[^\]\n]+\]/g) ?? []).length;
  const found = TEMPLATES.filter((t) => `${t.name} ${t.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  const discard = () => edited === null || window.confirm("Discard the changes to this text?");

  const pick = (next: string) => {
    if (!discard()) return;
    setTemplate(next);
    setTitle(`${TEMPLATES.find((t) => t.id === next)!.name} – ${project.name}`);
    setEdited(null);
    setId(0);
    setStatus("Draft");
    setMessage("");
  };
  const openSaved = (next: number) => {
    if (!next) return pick(template);
    if (!discard()) return;
    const draft = contents<Draft>(saved.find((r) => r.id === next)!);
    setId(next);
    setTemplate(draft.template);
    setTitle(draft.title);
    setEdited(draft.body);
    setStatus(draft.status);
    setMessage("");
  };
  const post = async (url: string, payload: unknown) => {
    const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    const reply = (await response?.json().catch(() => null)) as { id?: number; body?: string; error?: string } | null;
    return response?.ok && reply ? reply : { error: reply?.error ?? "Could not reach the server." };
  };
  const save = async () => {
    setBusy("save");
    const reply = await post("/api/sheets", { kind: "draft", id: id || undefined, projectId: project.id, data: { title, template, body, status } });
    if ("id" in reply && reply.id) {
      setId(reply.id);
      setEdited(body);
      await reload();
      setMessage("Saved.");
    } else setMessage(reply.error ?? "Could not save.");
    setBusy("");
  };
  const refine = async () => {
    setBusy("ai");
    setMessage("");
    const reply = await post("/api/assist", { mode: "draft", document: body, instruction });
    if ("body" in reply && reply.body) {
      setEdited(reply.body);
      setInstruction("");
      setMessage("Revised by AI. Check it before saving.");
    } else setMessage(reply.error ?? "Could not revise.");
    setBusy("");
  };
  const html = `<pre>${escapeHtml(body)}</pre>`;

  return (
    <Frame title="Legal">
      <div className="grid min-h-[620px] flex-1 gap-3 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2.4fr)_minmax(0,0.9fr)]">
        <Card title="Formats" icon={LibraryBig}>
          <label className="flex shrink-0 items-center gap-2 rounded-lg border border-[#d5def5] px-2">
            <Search size={16} aria-hidden />
            <input type="search" aria-label="Search formats" placeholder="Search formats..." value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 min-w-0 flex-1 bg-transparent text-[13px] font-medium outline-none" />
          </label>
          <div className="min-h-0 flex-1 overflow-auto">
            {[...new Set(found.map((t) => t.category))].map((category) => (
              <div key={category}>
                <h3 className="px-2 pt-2 text-[11px] font-bold text-[#3a477f]">{category}</h3>
                {found.filter((t) => t.category === category).map((t) => (
                  <button key={t.id} type="button" aria-pressed={t.id === template} onClick={() => pick(t.id)} className={`block w-full cursor-pointer rounded-lg px-2 py-1.5 text-left text-[13px] font-medium ${t.id === template ? "bg-[#0a3df5] font-bold text-white" : "hover:bg-[#eef3fe]"}`}>{t.name}</button>
                ))}
              </div>
            ))}
            {!found.length && <p className="p-4 text-center text-[13px]">No format matches.</p>}
          </div>
        </Card>

        <Card title="Document" icon={FilePen}
          extra={<span className="flex flex-wrap items-center gap-2">
            <button type="button" className={SECONDARY} onClick={() => downloadWord(title, title, html)}><Download size={16} aria-hidden /> Word</button>
            <button type="button" className={SECONDARY} onClick={() => printHtml(title, html)}><Printer size={16} aria-hidden /> Print / PDF</button>
            <button type="button" className={PRIMARY} disabled={!!busy || !title.trim()} onClick={save}><Save size={16} aria-hidden /> {busy === "save" ? "Saving…" : "Save"}</button>
          </span>}>
          <div className="flex shrink-0 gap-2">
            <input aria-label="Document title" value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} className={`${BOX} h-9`} />
            <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as Draft["status"])} className={`${BOX} h-9 w-28 bg-white`}><option>Draft</option><option>Final</option></select>
          </div>
          <textarea aria-label="Document text" value={body} onChange={(e) => setEdited(e.target.value)} className={`${BOX} min-h-0 flex-1 resize-none p-4 font-serif leading-relaxed`} />
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 text-[11px] font-medium">
            <p>{blanks ? `${blanks} blank${blanks > 1 ? "s" : ""} in [brackets] to fill.` : "No blanks left."} A starting format: have counsel review it before use.</p>
            {edited !== null && <button type="button" className="cursor-pointer font-bold text-[#0a3df5] underline" onClick={() => discard() && setEdited(null)}>Reset to the format</button>}
          </div>
          <form className="flex shrink-0 gap-2" onSubmit={(e) => { e.preventDefault(); void refine(); }}>
            <input aria-label="Instruction for AI" value={instruction} maxLength={1000} onChange={(e) => setInstruction(e.target.value)} placeholder="Tell AI what to change, e.g. add a 60-day payment term" className={`${BOX} h-10`} />
            <button type="submit" className={PRIMARY} disabled={!!busy || !instruction.trim()}><Sparkles size={16} aria-hidden /> {busy === "ai" ? "Revising…" : "Revise"}</button>
          </form>
          <p role="status" className="shrink-0 text-[13px] font-bold">{message}</p>
        </Card>

        <Card title="Details" icon={FilePen}>
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto">
            <label className="text-[11px] font-bold">Saved drafts
              <span className="flex gap-1">
                <select value={id} onChange={(e) => openSaved(Number(e.target.value))} className={`${BOX} h-9 bg-white`}>
                  <option value={0}>New from format</option>
                  {saved.map((r) => <option key={r.id} value={r.id}>{String(r.data.title)} ({String(r.data.status)})</option>)}
                </select>
                {!!id && <button type="button" aria-label="Delete draft" title="Delete draft" className="cursor-pointer rounded-lg p-2 text-[#c00d1e] hover:bg-[#fdecee]" onClick={async () => {
                  if (!window.confirm(`Delete "${title}"?`)) return;
                  const failed = await send(`/api/sheets?id=${id}`, "DELETE");
                  if (failed) return setMessage(failed);
                  setId(0);
                  setEdited(null);
                  await reload();
                }}><Trash2 size={16} aria-hidden /></button>}
              </span>
            </label>
            {edited !== null && <p className="text-[11px] font-medium">The text has been edited, so these no longer change it. Reset to the format to refill.</p>}
            {FIELDS.map(([key, label]) => (
              <label key={key} className="text-[11px] font-bold">{label}
                <input value={values[key] ?? ""} disabled={edited !== null} onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} className={`${BOX} h-9 disabled:opacity-60`} />
              </label>
            ))}
          </div>
        </Card>
      </div>
    </Frame>
  );
}
