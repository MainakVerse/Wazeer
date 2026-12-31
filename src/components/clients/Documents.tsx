"use client";

import { Download, FileText, NotebookPen, Paperclip, Pencil, Plus, Trash2, Upload, type LucideIcon } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { PANEL } from "@/components/analysis/Frame";
import type { Form } from "@/components/clients/FormModal";
import { day, IconButton, PRIMARY, type Change } from "@/components/clients/shared";
import type { ClientDetails, Note } from "@/types/client";

function Card({ icon: Icon, title, action, empty, children }: { icon: LucideIcon; title: string; action: ReactNode; empty: string; children: ReactNode[] }) {
  return (
    <section role="tabpanel" aria-label={title} className={`${PANEL} flex min-h-0 flex-col p-4 lg:flex-1`}>
      <div className="flex shrink-0 items-center gap-2 pb-2">
        <Icon size={20} aria-hidden />
        <h3 className="mr-auto text-[15px] font-bold">{title} ({children.length})</h3>
        {action}
      </div>
      {children.length ? <ul className="min-h-0 flex-1 divide-y divide-[#e6ecf9] overflow-auto">{children}</ul> : <p className="m-auto py-10 text-[13px] font-medium text-[#56628c]">{empty}</p>}
    </section>
  );
}

export function Notes({ client, change, openForm }: { client: ClientDetails; change: Change; openForm: (form: Form) => void }) {
  const form = (note?: Note) => openForm({
    title: note ? "Edit note" : "Add note",
    fields: [{ key: "title", label: "Title", required: true, value: note?.title }, { key: "text", label: "Note", type: "textarea", required: true, value: note?.text }],
    submit: (v) => change.change({ action: note ? "edit-note" : "add-note", item: note?.id, ...v }),
  });
  return (
    <Card icon={NotebookPen} title="Notes" empty="No notes yet." action={<button type="button" onClick={() => form()} className={PRIMARY}><Plus size={18} aria-hidden /> Add note</button>}>
      {client.notes.map((note) => (
        <li key={note.id} className="flex items-start gap-2 py-2.5">
          <div className="mr-auto min-w-0">
            <h4 className="text-[14px] font-bold">{note.title}</h4>
            <p className="whitespace-pre-wrap break-words text-[13px] font-medium">{note.text}</p>
            <p className="text-[11px] font-medium text-[#4a567f]">{note.author} · {day(note.date)}</p>
          </div>
          <IconButton icon={Pencil} label={`Edit ${note.title}`} onClick={() => form(note)} />
          <IconButton icon={Trash2} label={`Delete ${note.title}`} onClick={() => confirm("Delete this note?") && change.run("note", { action: "remove-note", item: note.id })} />
        </li>
      ))}
    </Card>
  );
}

const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

export function Attachments({ client, change }: { client: ClientDetails; change: Change }) {
  const input = useRef<HTMLInputElement>(null);
  const base = `/api/clients/${client.id}/files`;

  async function upload(files: File[]) {
    change.setError("");
    for (const file of files) {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch(base, { method: "POST", body }).catch(() => null);
      if (!response?.ok) {
        const reply = (await response?.json().catch(() => null)) as { error?: string } | null;
        change.setError(`${file.name}: ${reply?.error ?? "could not be uploaded."}`);
      }
    }
    change.reload();
  }

  return (
    <Card
      icon={Paperclip}
      title="Attachments"
      empty="No documents yet. Files can be up to 4 MB."
      action={
        <>
          <input ref={input} type="file" multiple hidden onChange={(e) => { void upload([...(e.target.files ?? [])]); e.target.value = ""; }} />
          <button type="button" onClick={() => input.current?.click()} className={PRIMARY}><Upload size={18} aria-hidden /> Add document</button>
        </>
      }
    >
      {client.files.map((file) => (
        <li key={file.id} className="flex items-center gap-2.5 py-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#e3ebff] text-[#0a3df5]"><FileText size={20} aria-hidden /></span>
          <div className="mr-auto min-w-0">
            <p className="break-words text-[14px] font-bold">{file.name}</p>
            <p className="text-[11px] font-medium text-[#4a567f]">{size(file.size)} · {file.author} · {day(file.date)}</p>
          </div>
          <a href={`${base}/${file.id}`} download aria-label={`Download ${file.name}`} title="Download" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#e0e6f8] text-[#0a3df5] hover:bg-[#eef3fe]"><Download size={17} aria-hidden /></a>
          <IconButton icon={Trash2} label={`Delete ${file.name}`} onClick={async () => { if (confirm(`Delete "${file.name}"?`)) change.setError((await change.save(`${base}/${file.id}`, "DELETE")) ?? ""); }} />
        </li>
      ))}
    </Card>
  );
}
