"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Field } from "@/lib/records";
import type { Workspace } from "@/types/workspace";

export type Editing = {
  title: string;
  fields: readonly Field[];
  initial?: Record<string, string | number | null>;
  url: string;
  method: "POST" | "PATCH";
  /** Sent along with the fields. */
  extra?: Record<string, string>;
};

const INPUT = "h-10 w-full rounded-lg border border-[#d5def5] bg-white px-3 text-[14px] font-medium outline-none focus:border-[#0a3df5]";

/** The add and edit form of every record. */
export function RecordDialog({ editing, data, onSubmit, onClose }: {
  editing: Editing;
  data: Workspace;
  onSubmit: (values: Record<string, unknown>) => Promise<string | null>;
  onClose: () => void;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const members = data.records.filter((r) => r.kind === "member").map((r) => String(r.data.title));

  // A record hangs off the step before it; without that step there is nothing to choose.
  const missing = editing.fields.some((f) => f.type === "project") && !data.projects.length
    ? ["No project yet. Move an engagement to Build from Project Management first.", "/project-management", "Go to Project Management"]
    : editing.fields.some((f) => f.type === "member" && !f.optional) && !members.length
      ? ["No team member yet. Invite one in Settings first.", "/settings", "Go to Settings"]
      : null;

  return (
    <dialog ref={(node) => { if (node && !node.open) node.showModal(); }} onClose={onClose} aria-label={editing.title} className="m-auto w-[560px] max-w-[94vw] rounded-2xl p-0 text-[#071358] shadow-2xl backdrop:bg-[#06185a]/50">
      <form
        className="flex max-h-[90dvh] flex-col gap-4 overflow-auto p-5"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          const failed = await onSubmit({ ...editing.extra, ...Object.fromEntries(new FormData(event.currentTarget)) });
          setBusy(false);
          if (failed) setError(failed);
          else onClose();
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold">{editing.title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-lg p-1 hover:bg-[#eef3fe]"><X size={22} aria-hidden /></button>
        </div>
        {missing && <p role="status" className="text-[14px] font-medium">{missing[0]} <Link href={missing[1]} className="font-bold text-[#0a3df5] underline">{missing[2]}</Link></p>}
        <div className={missing ? "hidden" : "grid grid-cols-2 gap-3"}>
          {editing.fields.map(({ key, label, type, options, optional }) => {
            // With only one project to choose, it is already chosen.
            const value = editing.initial?.[key] ?? (type === "project" && data.projects.length === 1 ? data.projects[0].id : "");
            const choices = type === "project" ? data.projects.map((p) => [String(p.id), `${p.name} – ${p.client}`])
              : (type === "member" ? members : options)?.map((o) => [o, o]);
            return (
              <label key={key} className="flex min-w-0 flex-col gap-1.5 text-[13px] font-bold">
                {label}
                {choices ? (
                  <select name={key} defaultValue={String(value)} required={!optional} className={`${INPUT} cursor-pointer`}>
                    {(type === "project" || type === "member") && <option value="">Choose…</option>}
                    {choices.map(([v, text]) => <option key={v} value={v}>{text}</option>)}
                  </select>
                ) : (
                  <input name={key} defaultValue={String(value)} required={!optional} maxLength={200} min={0} step="any" type={type === "money" || type === "number" ? "number" : type === "text" ? "text" : type} className={INPUT} />
                )}
              </label>
            );
          })}
        </div>
        {error && <p role="alert" className="text-[14px] font-bold text-[#c00d1e]">{error}</p>}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="h-11 cursor-pointer rounded-xl border border-[#d5def5] px-6 font-bold hover:bg-[#eef3fe]">Cancel</button>
          <button type="submit" disabled={busy || !!missing} className="h-11 cursor-pointer rounded-xl bg-[#0a3df5] px-6 font-bold text-white hover:brightness-110 disabled:opacity-60">{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </dialog>
  );
}
