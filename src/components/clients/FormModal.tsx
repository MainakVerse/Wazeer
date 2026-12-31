"use client";

import { X } from "lucide-react";
import { useState } from "react";

export type FormField = {
  key: string;
  label: string;
  type?: "text" | "textarea" | "select" | "date";
  options?: readonly string[];
  required?: boolean;
  value?: string;
  placeholder?: string;
  /** Takes the whole row, for long choices. */
  wide?: boolean;
};

export type Form = {
  title: string;
  fields: readonly FormField[];
  submit: (values: Record<string, string>) => Promise<string | null>;
  action?: string;
  /** Shown while saving, for the slow ones. */
  busy?: string;
};

const INPUT = "w-full rounded-lg border border-[#d5def5] bg-white px-3 text-[14px] font-medium outline-none focus:border-[#0a3df5]";

/** A dialog with a few fields. It stays open, with the reason, when saving fails. */
export function FormModal({ form, onClose }: { form: Form; onClose: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <dialog ref={(node) => { if (node && !node.open) node.showModal(); }} onClose={onClose} onCancel={(e) => busy && e.preventDefault()} aria-label={form.title} className="m-auto w-[600px] max-w-[94vw] rounded-2xl p-0 text-[#071358] shadow-2xl backdrop:bg-[#06185a]/50">
      <form
        className="flex max-h-[90dvh] flex-col gap-4 overflow-auto p-5"
        onSubmit={async (event) => {
          event.preventDefault();
          const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
          setBusy(true);
          setError("");
          const failed = await form.submit(values);
          setBusy(false);
          if (failed) setError(failed);
          else onClose();
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[19px] font-bold">{form.title}</h2>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="cursor-pointer rounded-lg p-1 hover:bg-[#eef3fe] disabled:opacity-40"><X size={22} aria-hidden /></button>
        </div>
        <fieldset disabled={busy} className="grid grid-cols-2 gap-3">
          {form.fields.map(({ key, label, type = "text", options, required, value = "", placeholder, wide }) => (
            <label key={key} className={`flex min-w-0 flex-col gap-1.5 text-[13px] font-bold ${!wide && (type === "select" || type === "date") ? "" : "col-span-2"}`}>
              <span>{label}{required && <span className="text-[#c00d1e]"> *</span>}</span>
              {type === "select" ? (
                <select name={key} defaultValue={value} required={required} className={`${INPUT} h-10 cursor-pointer`}>
                  {!required && <option value="">Not specified</option>}
                  {options?.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : type === "textarea" ? (
                <textarea name={key} defaultValue={value} required={required} placeholder={placeholder} rows={4} maxLength={5000} className={`${INPUT} py-2`} />
              ) : (
                <input name={key} type={type} defaultValue={value} required={required} placeholder={placeholder} maxLength={500} className={`${INPUT} h-10`} />
              )}
            </label>
          ))}
        </fieldset>
        {error && <p role="alert" className="text-[14px] font-bold text-[#c00d1e]">{error}</p>}
        <div className="flex items-center justify-end gap-3">
          {busy && form.busy && <p role="status" className="mr-auto text-[13px] font-medium">{form.busy}</p>}
          <button type="button" onClick={onClose} disabled={busy} className="h-11 cursor-pointer rounded-xl border border-[#d5def5] px-6 font-bold hover:bg-[#eef3fe] disabled:opacity-40">Cancel</button>
          <button type="submit" disabled={busy} className="h-11 cursor-pointer rounded-xl bg-[#0a3df5] px-6 font-bold text-white hover:brightness-110 disabled:opacity-60">{busy ? "Working…" : (form.action ?? "Save")}</button>
        </div>
      </form>
    </dialog>
  );
}
