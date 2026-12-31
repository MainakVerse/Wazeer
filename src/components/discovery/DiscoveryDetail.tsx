"use client";

import { ArrowRight, ChevronRight, ClipboardList, FileSignature, FolderOpen, ListChecks, LoaderCircle, Plus, Server, Sparkles, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Frame, PANEL, Tabs } from "@/components/analysis/Frame";
import { day, IconButton, PRIMARY, SECONDARY } from "@/components/clients/shared";
import { Generated } from "@/components/intake/Generated";
import { MeetingInput } from "@/components/intake/MeetingInput";
import { Transcripts } from "@/components/intake/Meetings";
import { useJobs } from "@/components/intake/useJobs";
import { CHECK } from "@/components/layout/Notifications";
import { send } from "@/components/workspace/useWorkspace";
import { APPROVAL_METHODS, DOC_KINDS, filled, known, lines, PRIORITIES, sowApproval, STEPS, type DocKind, type Fields, type Step, type TextField, type Version } from "@/lib/discovery";
import type { Discovery } from "@/lib/server/discovery";
import { DISCOVERY_STATUSES, type IntakeDetails } from "@/types/intake";

const TABS = [["Overview", ClipboardList], ["Stakeholders & Meetings", Users], ["Current State", Server], ["Requirements & Scope", ListChecks], ["Summary & SOW", FileSignature], ["Documents", FolderOpen]] as const;

const INPUT = "w-full rounded-xl border border-[#d5def5] bg-white p-2.5 text-[13px] font-medium outline-none focus:border-[#0a3df5]";

const Unknown = () => <span className="rounded-full bg-[#ffefdc] px-2 text-[11px] font-bold text-[#9a4a00]">unknown</span>;

type Edit = { value: (key: TextField) => string; set: (key: TextField, value: string) => void };

function Field({ edit, name, label, rows = 3, type, hint }: { edit: Edit; name: TextField; label: string; rows?: number; type?: "date" | "text"; hint?: string }) {
  const value = edit.value(name);
  const props = { value, placeholder: "unknown", maxLength: 10_000, className: INPUT };
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="flex items-center gap-2 text-[13px] font-bold">{label} {!known(value) && <Unknown />}</span>
      {type ? <input type={type} {...props} onChange={(e) => edit.set(name, e.target.value)} /> : <textarea rows={rows} {...props} onChange={(e) => edit.set(name, e.target.value)} />}
      {hint && <span className="text-[12px] font-medium text-[#4a567f]">{hint}</span>}
    </label>
  );
}

function Card({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`${PANEL} flex flex-col gap-3 p-4 ${wide ? "md:col-span-2" : ""}`}>
      <h3 className="text-[17px] font-bold">{title}</h3>
      {children}
    </section>
  );
}

function Panel({ tab, active, children }: { tab: string; active: string; children: ReactNode }) {
  // Hidden rather than removed, so that nothing typed is lost on a change of tab.
  return <div role="tabpanel" aria-label={tab} hidden={tab !== active} className={tab !== active ? "" : "grid min-h-0 flex-1 auto-rows-min gap-3 overflow-auto md:grid-cols-2"}>{children}</div>;
}

function Body({ intake, discovery }: { intake: IntakeDetails; discovery: Discovery }) {
  const router = useRouter();
  const running = useJobs(intake.id);
  const [tab, setTab] = useState<string>("Overview");
  const [edits, setEdits] = useState<Partial<Fields>>({});
  const [drafts, setDrafts] = useState<Partial<Record<DocKind, string>>>({});
  const [notes, setNotes] = useState<string>();
  const [approval, setApproval] = useState({ approver: "", date: "", method: "" });
  const [meeting, setMeeting] = useState(0);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const { fields, docs, versions, stage } = discovery;
  const url = `/api/discovery/${intake.id}`;
  const edit: Edit = { value: (key) => edits[key] ?? fields[key], set: (key, value) => setEdits((e) => ({ ...e, [key]: value })) };
  const contacts = edits.contacts ?? fields.contacts;
  const requirements = edits.requirements ?? fields.requirements;
  const dirty = Object.keys(edits).length > 0;
  const approved = sowApproval(docs, versions);
  const openQuestions = lines(edit.value("openQuestions")).length;
  const change = <K extends "contacts" | "requirements">(key: K, value: Fields[K]) => setEdits((e) => ({ ...e, [key]: value }));

  async function run(key: string, work: () => Promise<string | null>) {
    setBusy(key);
    setError("");
    const failed = await work();
    setError(failed ?? "");
    router.refresh();
    setBusy("");
    return !failed;
  }
  const save = () => run("save", async () => {
    const failed = await send(url, "POST", { action: "save", fields: edits });
    if (!failed) setEdits({});
    return failed;
  });
  const post = (key: string, body: object) => run(key, () => send(url, "POST", body));

  /** Fills the open tab's empty fields; a tab that is already full is replaced only if confirmed. */
  async function generate(step: Step) {
    const now = { ...fields, ...edits };
    const empty = STEPS[step].filter((k) => !filled(now[k]));
    if (!empty.length && !window.confirm(`Every ${step} field is filled. Replace them with AI suggestions?`)) return;
    const keys: readonly (keyof Fields)[] = empty.length ? empty : STEPS[step];
    setBusy("suggest");
    setError("");
    const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "suggest", step }) }).catch(() => null);
    const reply = (await response?.json().catch(() => null)) as { fields?: Partial<Fields>; error?: string } | null;
    const found = reply?.fields;
    if (response?.ok && found) setEdits((e) => ({ ...e, ...Object.fromEntries(keys.filter((k) => found[k] !== undefined && filled(found[k]!)).map((k) => [k, found[k]])) }));
    else setError(reply?.error ?? "Could not generate. Please try again.");
    setBusy("");
  }

  async function makeLink() {
    setBusy("link");
    setError("");
    const response = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "link" }) }).catch(() => null);
    const reply = (await response?.json().catch(() => null)) as { path?: string; error?: string } | null;
    if (response?.ok && reply?.path) setLink(window.location.origin + reply.path);
    else setError(reply?.error ?? "Could not create the link. Please try again.");
    router.refresh();
    setBusy("");
  }

  function docCard([kind, label]: (typeof DOC_KINDS)[number]) {
    const doc = docs[kind];
    const content = drafts[kind] ?? doc.content;
    const unsaved = content !== doc.content;
    const saveText = () => run(kind, async () => {
      const failed = await send(url, "POST", { action: "edit", kind, rev: doc.rev, content });
      if (!failed) setDrafts((d) => ({ ...d, [kind]: undefined }));
      return failed;
    });
    const history = versions.filter((v: Version) => v.kind === kind);
    return (
      <Card key={kind} title={label}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-auto text-[13px] font-bold">{!doc.content ? "Not drafted" : `${doc.status[0].toUpperCase()}${doc.status.slice(1)}${doc.status === "draft" ? "" : ` · version ${doc.version}`}`}</span>
          <button type="button" disabled={!!busy || dirty || unsaved} title={dirty ? "Save your changes first" : undefined} onClick={() => (!doc.content || window.confirm("Replace the current text with a new AI draft?")) && post(kind, { action: "draft", kind })} className={`${SECONDARY} disabled:opacity-50`}>
            {busy === kind ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : <Sparkles size={16} aria-hidden />} Draft with AI
          </button>
          <button type="button" disabled={!!busy || !unsaved} onClick={saveText} className={`${SECONDARY} disabled:opacity-50`}>Save text</button>
          <button type="button" disabled={!!busy || unsaved || doc.status !== "draft" || !doc.content.trim()} onClick={() => post(kind, { action: "approve", kind, rev: doc.rev })} className={`${SECONDARY} disabled:opacity-50`}>Approve</button>
          <button type="button" disabled={!!busy || unsaved || doc.status !== "approved"} onClick={() => post(kind, { action: "share", kind, rev: doc.rev })} className={`${SECONDARY} disabled:opacity-50`}>Share with client</button>
        </div>
        <textarea aria-label={label} rows={14} maxLength={100_000} value={content} onChange={(e) => setDrafts((d) => ({ ...d, [kind]: e.target.value }))} placeholder="Draft with AI, or write it here." className={INPUT} />
        {doc.status !== "draft" && <p className="text-[12px] font-medium text-[#4a567f]">Saving a change returns this to draft{kind === "sow" ? " and the new version will need the client's approval again" : ""}.</p>}
        {history.length > 0 && (
          <div className="flex flex-col gap-1">
            <h4 className="text-[13px] font-bold">Approved versions</h4>
            {history.map((v) => (
              <details key={v.version} className="rounded-xl border border-[#e0e6f8] p-2 text-[12px] font-medium">
                <summary className="cursor-pointer">
                  <b>Version {v.version}</b> · approved by {v.approvedBy}, {day(v.approvedAt)}{v.sharedAt ? ` · shared ${day(v.sharedAt)}` : ""}
                  {v.clientApprover && ` · client approval: ${v.clientApprover}, ${day(v.clientDate!)}, ${v.clientMethod}`}
                </summary>
                <p className="whitespace-pre-wrap pt-2">{v.content}</p>
              </details>
            ))}
          </div>
        )}
      </Card>
    );
  }

  const list = (name: TextField, label: string) => <Field edit={edit} name={name} label={label} rows={4} hint="One per line." />;

  return (
    <>
      <header className={`${PANEL} flex shrink-0 flex-col gap-2 p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-auto min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium">
              <Link href="/discovery" prefetch className="hover:underline">Discovery</Link>
              <ChevronRight size={12} aria-hidden />
              <span aria-current="page" className="font-bold">{intake.client}</span>
            </nav>
            <h2 className="font-heading text-[22px] font-bold leading-tight">{intake.client}</h2>
            <p className="text-[13px] font-medium">{intake.title}</p>
          </div>
          {dirty && <button type="button" disabled={!!busy} onClick={save} className={PRIMARY}>{busy === "save" ? "Saving…" : "Save changes"}</button>}
          <button type="button" disabled={!!busy || dirty || stage === "Build" || discovery.blockers.length > 0} onClick={() => window.confirm("Move this engagement to Build?") && post("build", { action: "build" })} className={PRIMARY}>
            {stage === "Build" ? "In Build" : <>Move to Build <ArrowRight size={18} aria-hidden /></>}
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <div className="text-[13px] font-bold">Stage<p className="pt-1 text-[15px]">{stage}</p></div>
          <label className="flex flex-col gap-1 text-[13px] font-bold">Status
            <select value={intake.discovery!.status} disabled={!!busy} onChange={(e) => run("status", () => send(`/api/intakes/${intake.id}`, "PATCH", { discovery: e.target.value }))} className={INPUT}>
              {DISCOVERY_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <Field edit={edit} name="owner" label="Owner" type="text" />
          <Field edit={edit} name="nextStep" label="Next step (client sees it)" type="text" />
          <Field edit={edit} name="due" label="Due date" type="date" />
        </div>
        {stage !== "Build" && (discovery.blockers.length > 0 || dirty) && (
          <p className="text-[12px] font-medium text-[#9a4a00]">Before Build: {[...(dirty ? ["Save your changes"] : []), ...discovery.blockers].join(" · ")}</p>
        )}
      </header>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {error && <p role="alert" className="shrink-0 text-[13px] font-bold text-[#c00d1e]">{error}</p>}
      {Object.hasOwn(STEPS, tab) && (
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
          <p role="status" className="mr-auto text-[13px] font-medium">{busy === "suggest" ? "Writing suggestions…" : "AI fills the empty fields on this tab. Check them, then save. Guesses are marked (assumed)."}</p>
          <button type="button" disabled={!!busy} onClick={() => generate(tab as Step)} className={`${SECONDARY} disabled:opacity-50`}>
            {busy === "suggest" ? <LoaderCircle size={16} className="animate-spin" aria-hidden /> : <Sparkles size={16} aria-hidden />} Generate with AI
          </button>
          {dirty && <button type="button" disabled={!!busy} onClick={save} className={PRIMARY}>Save changes</button>}
        </div>
      )}

      <Panel tab="Overview" active={tab}>
        <Card title="Problem and outcome">
          <Field edit={edit} name="problem" label="Problem statement" rows={5} />
          <Field edit={edit} name="outcome" label="Desired outcome" />
          <Field edit={edit} name="successMeasures" label="Success measures" />
        </Card>
        <Card title="Where discovery stands">
          <dl className="grid grid-cols-2 gap-3 text-[13px] font-bold">
            <div><dt>Discovery status</dt><dd className="text-[22px]">{intake.discovery!.status}</dd></div>
            <div><dt>Open questions</dt><dd className="text-[22px]">{openQuestions}</dd></div>
            <div><dt>Requirements</dt><dd className="text-[22px]">{requirements.length}</dd></div>
            <div><dt>SOW client approval</dt><dd className="text-[15px]">{approved ? `${approved.clientApprover}, ${day(approved.clientDate!)}` : "Not recorded"}</dd></div>
          </dl>
        </Card>
      </Panel>

      <Panel tab="Stakeholders & Meetings" active={tab}>
        <Card title="Stakeholders">
          <Field edit={edit} name="decisionMaker" label="Decision maker" rows={2} />
          <Field edit={edit} name="users" label="Users" />
        </Card>
        <Card title="Contacts and roles">
          {contacts.map((c, i) => (
            <div key={i} className="flex gap-2">
              {(["name", "role"] as const).map((k) => (
                <input key={k} aria-label={`Contact ${i + 1} ${k}`} placeholder={`${k}: unknown`} maxLength={200} value={c[k]} onChange={(e) => change("contacts", contacts.map((o, n) => (n === i ? { ...o, [k]: e.target.value } : o)))} className={INPUT} />
              ))}
              <IconButton icon={Trash2} label="Remove contact" onClick={() => change("contacts", contacts.filter((_, n) => n !== i))} />
            </div>
          ))}
          {!contacts.length && <p className="text-[13px] font-medium">Contacts <Unknown /></p>}
          <button type="button" onClick={() => change("contacts", [...contacts, { name: "", role: "" }])} className={`${SECONDARY} self-start`}><Plus size={16} aria-hidden /> Add contact</button>
        </Card>
        <MeetingInput intake={intake} working={running.some((n) => n.type === "transcribe")} onError={setError} />
        <Card title="Meeting notes">
          <textarea aria-label="Meeting notes" rows={8} maxLength={50_000} value={notes ?? intake.notes ?? ""} onChange={(e) => setNotes(e.target.value)} placeholder="Internal only. Never shown to the client." className={INPUT} />
          <button type="button" disabled={!!busy || notes === undefined} onClick={() => run("notes", async () => {
            const failed = await send(`/api/intakes/${intake.id}`, "PATCH", { notes });
            if (!failed) { setNotes(undefined); window.dispatchEvent(new Event(CHECK)); }
            return failed;
          })} className={`${SECONDARY} self-end disabled:opacity-50`}>Save notes</button>
        </Card>
        <div className="flex h-[420px] flex-col md:col-span-2">
          <Transcripts intakeId={intake.id} meetings={intake.meetings} selected={meeting} onSelect={setMeeting} active="" />
        </div>
      </Panel>

      <Panel tab="Current State" active={tab}>
        <Card title="How it works today">
          <Field edit={edit} name="process" label="Existing process" rows={5} />
          <Field edit={edit} name="painPoints" label="Pain points" rows={5} />
        </Card>
        <Card title="Systems and data">
          <Field edit={edit} name="systems" label="Systems" />
          <Field edit={edit} name="integrations" label="Integrations" />
          <Field edit={edit} name="dataSources" label="Data sources" />
          <Field edit={edit} name="access" label="Access needed" />
        </Card>
      </Panel>

      <Panel tab="Requirements & Scope" active={tab}>
        <Card title="Requirements" wide>
          {requirements.map((r, i) => {
            const set = (part: Partial<typeof r>) => change("requirements", requirements.map((o) => (o.id === r.id ? { ...o, ...part } : o)));
            return (
              <div key={r.id} className="flex flex-wrap gap-2">
                <input aria-label={`Requirement ${i + 1}`} placeholder="Requirement" maxLength={2000} value={r.text} onChange={(e) => set({ text: e.target.value })} className={`${INPUT} min-w-[240px] flex-[3]`} />
                <select aria-label={`Priority of requirement ${i + 1}`} value={r.priority} onChange={(e) => set({ priority: e.target.value as typeof r.priority })} className={`${INPUT} !w-28`}>
                  {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
                </select>
                <input aria-label={`Source of requirement ${i + 1}`} placeholder="Source: unknown" maxLength={200} value={r.source} onChange={(e) => set({ source: e.target.value })} className={`${INPUT} min-w-[160px] flex-1`} />
                <IconButton icon={Trash2} label="Remove requirement" onClick={() => change("requirements", requirements.filter((o) => o.id !== r.id))} />
              </div>
            );
          })}
          {!requirements.length && <p className="text-[13px] font-medium">No requirements yet. Empty rows are not saved.</p>}
          <button type="button" onClick={() => change("requirements", [...requirements, { id: crypto.randomUUID(), text: "", priority: "unknown", source: "" }])} className={`${SECONDARY} self-start`}><Plus size={16} aria-hidden /> Add requirement</button>
        </Card>
        <Card title="Scope">
          {list("inScope", "In scope")}
          {list("outScope", "Out of scope")}
          {list("assumptions", "Assumptions")}
          {list("constraints", "Constraints")}
        </Card>
        <Card title="To watch">
          {list("dependencies", "Dependencies")}
          {list("risks", "Risks (internal)")}
          {list("openQuestions", "Open questions")}
        </Card>
      </Panel>

      <Panel tab="Summary & SOW" active={tab}>
        {DOC_KINDS.map(docCard)}
        <Card title="Client approval of the statement of work">
          {approved ? (
            <p className="text-[13px] font-medium">Recorded: <b>{approved.clientApprover}</b> approved version {approved.version} on {day(approved.clientDate!)} by {approved.clientMethod?.toLowerCase()}.</p>
          ) : (
            <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); post("approval", { action: "clientApproval", rev: docs.sow.rev, ...approval }); }}>
              <input required aria-label="Approver" placeholder="Approver" maxLength={200} value={approval.approver} onChange={(e) => setApproval({ ...approval, approver: e.target.value })} className={INPUT} />
              <input required aria-label="Date of approval" type="date" value={approval.date} onChange={(e) => setApproval({ ...approval, date: e.target.value })} className={INPUT} />
              <select required aria-label="Method" value={approval.method} onChange={(e) => setApproval({ ...approval, method: e.target.value })} className={INPUT}>
                <option value="">Method…</option>
                {APPROVAL_METHODS.map((m) => <option key={m}>{m}</option>)}
              </select>
              <button type="submit" disabled={!!busy || docs.sow.status !== "shared"} className={`${PRIMARY} self-end`}>Record approval</button>
              {docs.sow.status !== "shared" && <p className="text-[12px] font-medium text-[#4a567f]">Share the statement of work first.</p>}
            </form>
          )}
        </Card>
        <Card title="Client portal">
          <p className="text-[13px] font-medium">A read-only link showing the stage, next step and shared documents. Anyone with the link can see them.</p>
          {link && <input readOnly aria-label="Client portal link" value={link} onFocus={(e) => e.target.select()} className={INPUT} />}
          {link && <p className="text-[12px] font-medium text-[#4a567f]">Copy it now; it is not shown again.</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={!!busy} onClick={() => (!discovery.hasLink || window.confirm("The old link will stop working. Continue?")) && makeLink()} className={SECONDARY}>{discovery.hasLink ? "Replace link" : "Create link"}</button>
            {discovery.hasLink && <button type="button" disabled={!!busy} onClick={() => { setLink(""); post("link", { action: "unlink" }); }} className={SECONDARY}>Turn off link</button>}
          </div>
        </Card>
      </Panel>

      {tab === "Documents" && (
        <>
          <p className="shrink-0 text-[13px] font-medium">Internal only; never shown on the client portal. The summary and statement of work are under Summary &amp; SOW.</p>
          <Generated stage="discovery" intakeId={intake.id} documents={intake.documents} working={running.some((n) => n.type === "documents") || busy === "documents"} error={error}
            onGenerate={(kinds, prompt) => run("documents", async () => {
              const failed = await send(`/api/intakes/${intake.id}/jobs`, "POST", { type: "documents", kinds, prompt });
              if (!failed) window.dispatchEvent(new Event(CHECK));
              return failed;
            })} />
        </>
      )}
    </>
  );
}

/** Without a discovery it is the page's loading state. */
export function DiscoveryDetail({ intake, discovery }: { intake?: IntakeDetails; discovery?: Discovery }) {
  return (
    <Frame title="Discovery">
      {intake && discovery ? <Body key={intake.id} intake={intake} discovery={discovery} /> : <p role="status" className="p-6 text-center text-[13px] font-medium">Loading discovery…</p>}
    </Frame>
  );
}
