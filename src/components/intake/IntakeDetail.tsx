"use client";

import { Building2, ChevronRight, ClipboardList, Clock, FileText, FolderOpen, LoaderCircle, Lock, Mic, NotebookPen, Paperclip, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Frame, PANEL, Tabs } from "@/components/analysis/Frame";
import { day, PRIMARY, SECONDARY } from "@/components/clients/shared";
import { Generated } from "@/components/intake/Generated";
import { Transcripts } from "@/components/intake/Meetings";
import { MeetingInput } from "@/components/intake/MeetingInput";
import { useJobs } from "@/components/intake/useJobs";
import { CHECK } from "@/components/layout/Notifications";
import { send } from "@/components/workspace/useWorkspace";
import type { IntakeDetails, Notice } from "@/types/intake";

const TABS = [["Intake Details", ClipboardList], ["Transcripts", Mic], ["Documents", FolderOpen], ["Attachments", Paperclip], ["Activity", Clock]] as const;

const STATUS: Record<IntakeDetails["status"], string> = {
  New: "bg-[#e6eefe] text-[#0b47c2]",
  "In Review": "bg-[#fdf0dc] text-[#8a5300]",
  Approved: "bg-[#e3f7ec] text-[#0f6b3c]",
};

const FIELDS = [
  ["problem", "Business problem"], ["outcome", "Desired outcome"], ["scope", "Scope"], ["constraints", "Constraints"],
  ["budget", "Budget"], ["timeline", "Timeline"], ["questions", "Open questions"], ["nextStep", "Next step"],
] as const;

function Body({ intake }: { intake: IntakeDetails }) {
  const router = useRouter();
  const running = useJobs(intake.id);
  const [tab, setTab] = useState<string>("Intake Details");
  const [prompt, setPrompt] = useState("");
  const [notes, setNotes] = useState(intake.notes ?? "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [active, setActive] = useState("");
  const [meeting, setMeeting] = useState(0);
  const working = (type: Notice["type"]) => busy === type || running.some((n) => n.type === type);
  const unsaved = notes !== (intake.notes ?? "");

  async function act(key: string, url: string, method: string, body: unknown) {
    setBusy(key);
    setError("");
    const failed = await send(url, method, body);
    setError(failed ?? "");
    if (!failed) {
      window.dispatchEvent(new Event(CHECK));
      router.refresh();
    }
    setBusy("");
    return !failed;
  }
  const saveNotes = () => act("notes", `/api/intakes/${intake.id}`, "PATCH", { notes });
  // What has been typed is saved first, so that the AI reads it.
  async function start(type: "analyse" | "documents", body: object) {
    if (unsaved && !(await saveNotes())) return;
    await act(type, `/api/intakes/${intake.id}/jobs`, "POST", { type, ...body });
  }

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#e3ebff] text-[#0a3df5]"><Building2 size={30} aria-hidden /></span>
        <div className="mr-auto min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium">
            <Link href="/intake" prefetch className="hover:underline">Intake</Link>
            <ChevronRight size={12} aria-hidden />
            <span aria-current="page" className="font-bold">{intake.client}</span>
          </nav>
          <h2 className="font-heading text-[22px] font-bold leading-tight">{intake.client}</h2>
          <p className="text-[13px] font-medium">{intake.title} <span className="text-[#4a567f]">· Last saved {day(intake.savedAt)}</span></p>
        </div>
        <span className={`rounded-full px-4 py-2 text-[14px] font-bold ${STATUS[intake.status]}`}>{intake.status}</span>
        <span className="flex h-10 items-center gap-2 rounded-full border border-[#dfe5f6] bg-white px-4 text-[14px] font-bold"><Lock size={16} aria-hidden /> Internal only</span>
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {error && <p role="alert" className="shrink-0 text-[13px] font-bold text-[#c00d1e]">{error}</p>}

      {/* Hidden rather than removed, so the consent and unsaved text survive a change of tab. */}
      <div role="tabpanel" aria-label="Intake Details" hidden={tab !== "Intake Details"} className={tab !== "Intake Details" ? "" : "grid min-h-0 flex-1 gap-3 md:grid-cols-2 md:grid-rows-[minmax(0,1fr)]"}>
        <div className="flex min-h-0 flex-col gap-3">
          <section className={`${PANEL} flex shrink-0 flex-col gap-2 p-4`}>
            <label htmlFor="prompt" className="flex items-center gap-2 text-[17px] font-bold"><Sparkles size={19} className="text-[#0a3df5]" aria-hidden /> AI assistant</label>
            <textarea id="prompt" rows={3} maxLength={2000} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Optional: tell the AI what to look for, e.g. focus on integration risks." className="resize-none rounded-xl border border-[#d5def5] p-3 text-[13px] font-medium outline-none focus:border-[#0a3df5]" />
            <button type="button" disabled={working("analyse")} onClick={() => start("analyse", { prompt })} className={`${PRIMARY} self-end`}>
              {working("analyse") ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <Sparkles size={18} aria-hidden />}
              {working("analyse") ? "Analysing…" : "Analyse intake"}
            </button>
          </section>
          <MeetingInput intake={intake} working={running.some((n) => n.type === "transcribe")} onError={setError} />
          <section className={`${PANEL} flex min-h-[180px] flex-1 flex-col gap-2 p-4`}>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="notes" className="flex items-center gap-2 text-[17px] font-bold"><NotebookPen size={19} aria-hidden /> Notes</label>
              <button type="button" disabled={!unsaved || busy === "notes"} onClick={saveNotes} className={`${SECONDARY} disabled:cursor-default disabled:opacity-50`}>{unsaved ? "Save notes" : "Saved"}</button>
            </div>
            <textarea id="notes" value={notes} maxLength={50_000} onChange={(e) => setNotes(e.target.value)} placeholder="Start typing your notes…" className="min-h-0 flex-1 resize-none rounded-xl border border-[#d5def5] p-3 text-[13px] font-medium outline-none focus:border-[#0a3df5]" />
          </section>
        </div>

        <section className={`${PANEL} flex min-h-0 flex-col gap-3 overflow-auto p-4`}>
          <h3 className="text-[17px] font-bold">Insights</h3>
          {intake.gist
            ? <p className="whitespace-pre-wrap text-[13px] font-medium">{intake.gist}</p>
            : <p className="text-[13px] font-medium text-[#56628c]">Choose “Analyse intake” to form a gist from the client research, meetings and notes.</p>}
          {intake.signals.map((s) => (
            <article key={s.kind} className="rounded-xl border border-[#e0e6f8] p-3">
              <h4 className="text-[13px] font-bold">{s.kind}</h4>
              <p className="text-[13px] font-medium">{s.text}</p>
              {s.at && intake.meetings.some((m) => m.transcript.some((l) => l.at === s.at)) && (
                <button type="button" onClick={() => { setMeeting(intake.meetings.find((m) => m.transcript.some((l) => l.at === s.at))!.id); setActive(s.at); setTab("Transcripts"); }} className="cursor-pointer text-[12px] font-bold text-[#0a3df5] hover:underline">From transcript ({s.at})</button>
              )}
            </article>
          ))}
          <dl className="flex flex-col gap-2">
            {FIELDS.filter(([key]) => intake.form[key]).map(([key, label]) => (
              <div key={key}>
                <dt className="text-[13px] font-bold">{label}</dt>
                <dd className="whitespace-pre-wrap text-[13px] font-medium">{intake.form[key]}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {tab === "Transcripts" && <Transcripts intakeId={intake.id} meetings={intake.meetings} selected={meeting} onSelect={(id) => { setMeeting(id); setActive(""); }} active={active} />}
      {tab === "Documents" && <Generated stage="intake" intakeId={intake.id} documents={intake.documents} working={working("documents")} error={error} onGenerate={(kinds, prompt) => start("documents", { kinds, prompt })} />}
      {(tab === "Attachments" || tab === "Activity") && (
        <ul role="tabpanel" aria-label={tab} className={`${PANEL} min-h-0 divide-y divide-[#e6ecf9] overflow-auto px-4`}>
          {tab === "Attachments"
            ? intake.attachments.map((f) => <li key={f.name} className="flex items-center gap-3 py-3 text-[13px] font-medium"><FileText size={18} aria-hidden /> <b>{f.name}</b> {f.size}</li>)
            : intake.activity.map((a) => <li key={a.text} className="py-3 text-[13px] font-medium"><b>{a.text}</b> · {a.author} · {day(a.date)}</li>)}
          {tab === "Attachments" && !intake.attachments.length && <li className="py-3 text-[13px] font-medium">No attachments came with this intake.</li>}
        </ul>
      )}
    </>
  );
}

/** Without an intake it is the page's loading state. */
export function IntakeDetail({ intake }: { intake?: IntakeDetails }) {
  return (
    <Frame title="Intake">
      {intake ? <Body key={intake.id} intake={intake} /> : <p role="status" className="p-6 text-center text-[13px] font-medium">Loading intake…</p>}
    </Frame>
  );
}
