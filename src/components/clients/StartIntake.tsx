"use client";

import { ArrowRight, LoaderCircle, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PRIMARY, SECONDARY } from "@/components/clients/shared";
import { INTAKE_SOURCES, type IntakeSource } from "@/lib/intake-sources";
import type { ClientDetails } from "@/types/client";

/** Asks which parts of the research the intake is built from. Parts with nothing in them cannot be chosen. */
export function StartIntake({ client, onClose }: { client: ClientDetails; onClose: () => void }) {
  const router = useRouter();
  const count = (key: IntakeSource) => (client[key].length ? (typeof client[key] === "string" ? 1 : client[key].length) : 0);
  const available = INTAKE_SOURCES.map(([key]) => key).filter(count);
  const [chosen, setChosen] = useState<IntakeSource[]>(available);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const every = chosen.length === available.length;

  async function start() {
    const response = await fetch(`/api/clients/${client.id}/intake`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ sources: chosen }) }).catch(() => null);
    const reply = (await response?.json().catch(() => null)) as { id?: number; error?: string } | null;
    if (!response?.ok || !reply?.id) return reply?.error ?? "Could not start the intake. Please try again.";
    onClose();
    router.refresh();
    router.push(`/intake/${reply.id}`);
    return "";
  }

  return (
    <dialog ref={(node) => { if (node && !node.open) node.showModal(); }} onClose={onClose} onCancel={(e) => busy && e.preventDefault()} aria-labelledby="start-intake" className="m-auto w-[600px] max-w-[94vw] rounded-2xl p-0 text-[#071358] shadow-2xl backdrop:bg-[#06185a]/50">
      <form
        className="flex max-h-[90dvh] flex-col gap-4 overflow-auto p-5"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(await start());
          setBusy(false);
        }}
      >
        <div className="flex items-center justify-between">
          <h2 id="start-intake" className="text-[19px] font-bold">Start Intake</h2>
          <button type="button" onClick={onClose} disabled={busy} aria-label="Close" className="cursor-pointer rounded-lg p-1 hover:bg-[#eef3fe] disabled:opacity-40"><X size={22} aria-hidden /></button>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-medium">Choose the research on {client.name} to build the intake from.</p>
          <button type="button" disabled={busy || !available.length} onClick={() => setChosen(every ? [] : available)} className={SECONDARY}>{every ? "Clear all" : "Select all"}</button>
        </div>
        <fieldset disabled={busy} className="grid gap-2 sm:grid-cols-2">
          {INTAKE_SOURCES.map(([key, label]) => (
            <label key={key} className={`flex items-center gap-3 rounded-xl border border-[#e0e6f8] p-3 text-[13px] font-bold ${count(key) ? "cursor-pointer hover:bg-[#eef3fe]" : "opacity-50"}`}>
              <input type="checkbox" disabled={!count(key)} checked={chosen.includes(key)} onChange={(e) => setChosen((all) => (e.target.checked ? [...all, key] : all.filter((k) => k !== key)))} className="h-4 w-4 accent-[#0a3df5]" />
              <span className="mr-auto">{label}</span>
              <span className="text-[12px] font-medium text-[#4a567f]">{!count(key) ? "Empty" : typeof client[key] === "string" ? "" : count(key)}</span>
            </label>
          ))}
        </fieldset>
        {error && <p role="alert" className="text-[13px] font-bold text-[#c00d1e]">{error}</p>}
        <div className="flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className={SECONDARY}>Cancel</button>
          <button type="submit" disabled={busy || !chosen.length} className={PRIMARY}>
            {busy ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <ArrowRight size={18} aria-hidden />}
            {busy ? "Starting…" : "Generate intake"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
