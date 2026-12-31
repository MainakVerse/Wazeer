"use client";

import { LoaderCircle, Mic, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { PANEL } from "@/components/analysis/Frame";
import { SECONDARY } from "@/components/clients/shared";
import { RecordingModal } from "@/components/intake/RecordingModal";
import { CHECK } from "@/components/layout/Notifications";
import type { IntakeDetails } from "@/types/intake";

/** Records or takes in a meeting, once everyone's consent is confirmed. */
export function MeetingInput({ intake, working, onError }: { intake: IntakeDetails; working: boolean; onError: (error: string) => void }) {
  const [consent, setConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [sending, setSending] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const busy = working || sending;

  async function upload(chosen: File) {
    setSending(true);
    onError("");
    const body = new FormData();
    body.set("file", chosen);
    const response = await fetch(`/api/intakes/${intake.id}/files`, { method: "POST", body }).catch(() => null);
    if (response?.ok) window.dispatchEvent(new Event(CHECK));
    else onError(((await response?.json().catch(() => null)) as { error?: string } | null)?.error ?? "Could not upload the file. Please try again.");
    setSending(false);
  }

  return (
    <section className={`${PANEL} flex shrink-0 flex-col gap-2 p-4`}>
      <h3 className="text-[17px] font-bold">Meeting input</h3>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!consent || busy} onClick={() => setRecording(true)} className={`${SECONDARY} disabled:cursor-default disabled:opacity-50`}><Mic size={16} aria-hidden /> Record meeting</button>
        <button type="button" disabled={!consent || busy} onClick={() => file.current?.click()} className={`${SECONDARY} disabled:cursor-default disabled:opacity-50`}><Upload size={16} aria-hidden /> Add recording</button>
        {busy && <p role="status" className="flex items-center gap-1.5 text-[13px] font-bold"><LoaderCircle size={16} className="animate-spin" aria-hidden /> Transcribing…</p>}
      </div>
      <input ref={file} type="file" hidden accept="audio/*,video/mp4,video/webm,.txt,.md,.vtt,.srt" onChange={(e) => { const chosen = e.target.files?.[0]; e.target.value = ""; if (chosen) upload(chosen); }} />
      <label className="flex cursor-pointer items-start gap-2 text-[12px] font-medium">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0a3df5]" />
        I confirm that all participants have consented to record/upload this conversation.
      </label>
      {recording && (
        <RecordingModal client={intake.client} title={intake.title} participants={[intake.form.owner, ...intake.form.stakeholders]} onSave={upload} onClose={() => setRecording(false)} />
      )}
    </section>
  );
}
