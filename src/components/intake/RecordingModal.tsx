"use client";

import { Check, Download, Flag, Mic, Pause, Play, RotateCcw, ShieldCheck, Square, Users, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";


const BARS = 56;
const SILENT = Array<number>(BARS).fill(0);
const BUTTON = "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#d5def5] bg-white px-4 text-sm font-semibold hover:bg-[#eef3fe] disabled:cursor-default disabled:opacity-45 disabled:hover:bg-white";
const DANGER = "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#dc2626] px-4 text-sm font-semibold text-white hover:bg-[#b91c1c]";
const PRIMARY = "flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0b5cf5] px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(11,92,245,.3)] hover:brightness-110 disabled:cursor-default disabled:opacity-45";

const clock = (ms: number) => {
  const total = Math.floor(ms / 1000);
  return [Math.floor(total / 60), total % 60].map((n) => String(n).padStart(2, "0")).join(":");
};

const STATUS = {
  idle: ["Ready to record", "bg-[#e6eefe] text-[#0b47c2]"],
  starting: ["Waiting for the microphone…", "bg-[#e6eefe] text-[#0b47c2]"],
  recording: ["Recording", "bg-[#fde8e8] text-[#a11d1d]"],
  paused: ["Paused", "bg-[#fdf0dc] text-[#8a5300]"],
  done: ["Recording finished", "bg-[#e3f7ec] text-[#0f6b3c]"],
} as const;

/** Records from the microphone and hands the file to the page to upload. */
export function RecordingModal({ client, title, participants, onSave, onClose }: {
  client: string;
  title: string;
  participants: string[];
  onSave: (file: File) => void;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<keyof typeof STATUS>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [levels, setLevels] = useState(SILENT);
  const [markers, setMarkers] = useState<{ id: number; at: number; note: string }[]>([]);
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [mic, setMic] = useState("");
  const [name, setName] = useState(`${client} - ${title} - Meeting`);
  const [audio, setAudio] = useState<{ url: string; type: string } | null>(null);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const context = useRef<AudioContext | null>(null);
  const analyser = useRef<AnalyserNode | null>(null);
  /** Set when the modal goes away, so that a permission granted late does not leave the mic on. */
  const gone = useRef(false);

  /** Stops the recorder and lets the microphone go; what was recorded arrives in `onstop`. */
  const release = () => {
    if (recorder.current && recorder.current.state !== "inactive") recorder.current.stop();
    recorder.current?.stream.getTracks().forEach((track) => track.stop());
    context.current?.close();
    context.current = null;
    analyser.current = null;
  };

  useEffect(() => {
    gone.current = false;
    const element = dialog.current;
    element?.showModal();
    navigator.mediaDevices?.enumerateDevices().then((all) => setMics(all.filter((d) => d.kind === "audioinput" && d.label)));
    return () => {
      gone.current = true;
      release();
      element?.close();
    };
  }, []);

  // Time and input level, only while sound is being recorded.
  useEffect(() => {
    if (phase !== "recording") return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const passed = now - last;
      last = now;
      setElapsed((ms) => ms + passed);
      const node = analyser.current;
      if (!node) return;
      const wave = new Uint8Array(node.fftSize);
      node.getByteTimeDomainData(wave);
      const rms = Math.sqrt(wave.reduce((sum, v) => sum + ((v - 128) / 128) ** 2, 0) / wave.length);
      setLevels((all) => [...all.slice(1), Math.min(1, rms * 4)]);
    }, 80);
    return () => clearInterval(timer);
  }, [phase]);

  async function start() {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("This browser cannot record. Open the page over HTTPS or on localhost in a current browser.");
      return;
    }
    setPhase("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: mic ? { deviceId: { exact: mic } } : true });
      if (gone.current) return stream.getTracks().forEach((track) => track.stop());
      const chunks: Blob[] = [];
      const next = new MediaRecorder(stream, { audioBitsPerSecond: 24_000 }); // small enough to upload, clear enough to transcribe
      next.ondataavailable = (e) => chunks.push(e.data);
      next.onstop = () => {
        const blob = new Blob(chunks, { type: next.mimeType });
        setAudio({ url: URL.createObjectURL(blob), type: next.mimeType });
        setPhase("done");
      };
      context.current = new AudioContext();
      analyser.current = context.current.createAnalyser();
      context.current.createMediaStreamSource(stream).connect(analyser.current);
      next.start(1000);
      recorder.current = next;
      setPhase("recording");
      // Device names are only given out once the microphone has been allowed.
      const all = await navigator.mediaDevices.enumerateDevices();
      setMics(all.filter((d) => d.kind === "audioinput" && d.label));
    } catch (problem) {
      release();
      setPhase("idle");
      const kind = problem instanceof DOMException ? problem.name : "";
      setError(kind === "NotAllowedError" ? "Microphone access was blocked. Allow it from the address bar, then try again."
        : kind === "NotFoundError" || kind === "OverconstrainedError" ? "No microphone found. Connect one and try again."
          : "Could not start the microphone. Close other apps using it and try again.");
    }
  }

  function pauseOrResume() {
    if (phase === "recording") {
      recorder.current?.pause();
      setPhase("paused");
    } else {
      recorder.current?.resume();
      setPhase("recording");
    }
  }

  const discard = () => {
    if (audio) URL.revokeObjectURL(audio.url);
    setAudio(null);
    setElapsed(0);
    setLevels(SILENT);
    setMarkers([]);
    setPhase("idle");
  };

  const unsaved = phase === "recording" || phase === "paused" || phase === "done";
  const close = () => {
    if (unsaved && !leaving) return setLeaving(true);
    release();
    if (audio) URL.revokeObjectURL(audio.url);
    onClose();
  };

  // On the document, because focus leaves the dialog when the button holding it is removed.
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      close();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  });

  const extension = audio?.type.includes("mp4") ? "m4a" : audio?.type.includes("ogg") ? "ogg" : "webm";
  const fileName = `${name.trim().replace(/[\\/:*?"<>|]/g, "-") || "Meeting"}.${extension}`;
  const [label, colours] = STATUS[phase];

  // In the body, so that the zoom of the page behind does not scale the modal.
  return createPortal(
    <dialog
      ref={dialog}
      aria-labelledby="recording-title"
      className="m-auto max-h-[calc(100dvh-24px)] w-[min(760px,calc(100vw-24px))] overflow-auto rounded-2xl border border-[#dce3f5] bg-white p-0 text-[#0a1240] shadow-[0_24px_64px_rgba(3,22,100,.35)] backdrop:bg-[#0a1240]/55"
    >
      <div className="flex items-start gap-3 bg-[#052487] px-5 py-4 text-white">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15"><Mic size={22} aria-hidden /></span>
        <div className="mr-auto min-w-0">
          <h2 id="recording-title" className="font-heading text-lg font-bold">Record Meeting</h2>
          <p className="truncate text-sm text-[#dbe6ff]">{client} – {title}</p>
        </div>
        <button type="button" onClick={close} aria-label="Close" title="Close" className="cursor-pointer rounded-lg p-1.5 hover:bg-white/20"><X size={20} aria-hidden /></button>
      </div>

      <div className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_240px]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#dce3f5] bg-[#f5f8fe] p-4">
            <span role="status" className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${colours}`}>
              {phase === "recording" && <span className="h-2 w-2 animate-pulse rounded-full bg-[#dc2626]" />}
              {label}
            </span>
            <p className="text-5xl font-bold tabular-nums" aria-label="Time recorded">{clock(elapsed)}</p>
            <div className="flex h-14 w-full items-center justify-center gap-[3px]" aria-hidden>
              {levels.map((level, i) => (
                <span key={i} className={`w-full max-w-[5px] rounded-full ${phase === "recording" ? "bg-[#0b5cf5]" : "bg-[#b7c6ee]"}`} style={{ height: 4 + level * 52 }} />
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {phase === "idle" || phase === "starting" ? (
                <button type="button" onClick={start} disabled={phase === "starting"} className={PRIMARY}><Mic size={17} aria-hidden /> Start recording</button>
              ) : phase === "done" ? (
                <button type="button" onClick={discard} className={BUTTON}><RotateCcw size={16} aria-hidden /> Record again</button>
              ) : (
                <>
                  <button type="button" onClick={pauseOrResume} className={BUTTON}>
                    {phase === "recording" ? <><Pause size={16} aria-hidden /> Pause</> : <><Play size={16} aria-hidden /> Resume</>}
                  </button>
                  <button type="button" onClick={() => setMarkers((all) => [...all, { id: all.length + 1, at: elapsed, note: "" }])} className={BUTTON}><Flag size={16} aria-hidden /> Add marker</button>
                  <button type="button" onClick={release} className={DANGER}><Square size={14} fill="currentColor" aria-hidden /> Stop</button>
                </>
              )}
            </div>
          </div>
          {error && <p role="alert" className="rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-semibold text-[#b91c1c]">{error}</p>}
          {audio && <audio controls src={audio.url} className="w-full" />}
          <label className="text-sm font-semibold">
            Recording name
            <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-[#d5def5] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Microphone
            <select value={mic} onChange={(e) => setMic(e.target.value)} disabled={phase !== "idle"} className="mt-1 h-10 w-full cursor-pointer rounded-lg border border-[#d5def5] bg-white px-2 font-normal disabled:opacity-60">
              <option value="">Default microphone</option>
              {mics.map((d) => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
            </select>
          </label>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <p className="flex gap-2 rounded-xl bg-[#e3f7ec] p-3 text-xs font-semibold text-[#0f6b3c]">
            <ShieldCheck size={16} className="shrink-0" aria-hidden /> Consent confirmed for all participants.
          </p>
          <section className="rounded-xl border border-[#dce3f5] p-3">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold"><Users size={15} aria-hidden /> Participants ({participants.length})</h3>
            <ul className="flex flex-wrap gap-1.5">
              {participants.map((p) => <li key={p} className="rounded-md bg-[#e4eefe] px-2 py-0.5 text-xs font-semibold">{p}</li>)}
            </ul>
          </section>
          <section className="min-h-0 rounded-xl border border-[#dce3f5] p-3">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-bold"><Flag size={15} aria-hidden /> Markers ({markers.length})</h3>
            {markers.length === 0 && <p className="text-xs text-[#56628c]">Add a marker while recording to flag an important moment.</p>}
            <ul className="flex max-h-48 flex-col gap-1.5 overflow-auto">
              {markers.map((m) => (
                <li key={m.id} className="flex items-center gap-2 text-xs">
                  <span className="font-semibold tabular-nums text-[#0a4ae0]">{clock(m.at)}</span>
                  <input aria-label={`Note for marker at ${clock(m.at)}`} placeholder="Add a note" value={m.note} onChange={(e) => setMarkers((all) => all.map((x) => (x.id === m.id ? { ...x, note: e.target.value } : x)))} className="h-7 min-w-0 flex-1 rounded-md border border-[#d5def5] px-2" />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#dce3f5] px-5 py-3">
        {leaving ? (
          <>
            <p role="alert" className="mr-auto text-sm font-semibold text-[#b91c1c]">Close and lose this recording?</p>
            <button type="button" onClick={() => setLeaving(false)} className={BUTTON}>Keep it</button>
            <button type="button" onClick={close} className={DANGER}>Discard</button>
          </>
        ) : (
          <>
            <p className="mr-auto text-xs text-[#56628c]">It is uploaded and transcribed when you add it.</p>
            <button type="button" onClick={close} className={BUTTON}>Cancel</button>
            {audio && <a href={audio.url} download={fileName} className={BUTTON}><Download size={16} aria-hidden /> Download</a>}
            <button type="button" disabled={!audio} className={PRIMARY} onClick={async () => {
              if (!audio) return;
              const blob = await (await fetch(audio.url)).blob();
              // Markers have no place in the audio, so they stay with the file name.
              const flags = markers.map((m) => `${clock(m.at).replace(":", ".")} ${m.note.trim()}`.trim()).join(", ");
              const stem = fileName.slice(0, -extension.length - 1);
              onSave(new File([blob], `${flags ? `${stem} [${flags}]`.replace(/[\\/:*?"<>|]/g, "-").slice(0, 180) : stem}.${extension}`, { type: audio.type }));
              URL.revokeObjectURL(audio.url);
              onClose();
            }}>
              <Check size={17} aria-hidden /> Add to recordings
            </button>
          </>
        )}
      </div>
    </dialog>,
    document.body,
  );
}
