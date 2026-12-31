"use client";

import { Download, ExternalLink, LoaderCircle, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { PRIMARY, SECONDARY } from "@/components/clients/shared";
import type { Deck } from "@/lib/server/render";

type Table = { columns: string[]; rows: string[][] };

/** A spreadsheet or deck, shown from what the file was rendered from. */
function Contents({ url, format }: { url: string; format: "pptx" | "csv" }) {
  const [source, setSource] = useState<Deck | Table | null>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const stop = new AbortController();
    fetch(`${url}?view`, { signal: stop.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setSource(((await response.json()) as { source: Deck | Table | null }).source);
      })
      .catch(() => stop.signal.aborted || setFailed(true));
    return () => stop.abort();
  }, [url]);

  const note = failed ? "Could not open the document. Please try again."
    : source === undefined ? "Opening…"
    : source === null ? "This deck was made before previews existed. Download it, or regenerate it to read it here."
    : "";
  if (note || !source) return <p role="status" className="m-auto p-6 text-center text-[13px] font-medium">{note}</p>;

  if (format === "csv") {
    const { columns, rows } = source as Table;
    return (
      <table className="w-full border-collapse text-left text-[13px] font-medium">
        <thead className="sticky top-0 bg-[#eef3fe]">
          <tr>{columns.map((c) => <th key={c} className="border border-[#d5def5] p-2 font-bold">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>{columns.map((c, i) => <td key={c} className="border border-[#d5def5] p-2 align-top">{row[i]}</td>)}</tr>
          ))}
        </tbody>
      </table>
    );
  }

  const deck = source as Deck;
  return (
    <ol className="flex flex-col gap-3 p-3">
      {[{ title: deck.title, bullets: [deck.subtitle], notes: "" }, ...deck.slides].map((slide, i) => (
        <li key={i} className="rounded-xl border border-[#d5def5] bg-white p-4">
          <h3 className="text-[15px] font-bold">{i + 1}. {slide.title}</h3>
          <ul className="list-disc pl-5 text-[13px] font-medium">{slide.bullets.map((b, n) => <li key={n}>{b}</li>)}</ul>
          {slide.notes && <p className="pt-2 text-[12px] font-medium text-[#4a567f]">Speaker notes: {slide.notes}</p>}
        </li>
      ))}
    </ol>
  );
}

/** Opens one document, with a box to tell the AI how to write it again. */
export function DocumentViewer({ url, label, format, working, error, onRegenerate, onClose }: {
  url: string; label: string; format: "pdf" | "pptx" | "csv"; working: boolean; error: string;
  onRegenerate: (prompt: string) => void; onClose: () => void;
}) {
  const [prompt, setPrompt] = useState("");
  return (
    <dialog ref={(node) => { if (node && !node.open) node.showModal(); }} onClose={onClose} aria-label={label} className="m-auto h-[90dvh] w-[1000px] max-w-[94vw] rounded-2xl p-0 text-[#071358] shadow-2xl backdrop:bg-[#06185a]/50">
      <div className="flex h-full flex-col gap-3 p-4">
        <div className="flex items-center gap-2">
          <h2 className="mr-auto text-[19px] font-bold">{label}</h2>
          {format === "pdf" && <a href={`${url}?view`} target="_blank" rel="noreferrer" className={SECONDARY}><ExternalLink size={16} aria-hidden /> New tab</a>}
          <a href={url} download className={SECONDARY}><Download size={16} aria-hidden /> Download</a>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-lg p-1 hover:bg-[#eef3fe]"><X size={22} aria-hidden /></button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-auto rounded-xl border border-[#e0e6f8]">
          {format === "pdf"
            ? <iframe key={url} src={`${url}?view`} title={label} className="h-full w-full" />
            : <Contents key={url} url={url} format={format} />}
        </div>
        {error && <p role="alert" className="text-[13px] font-bold text-[#c00d1e]">{error}</p>}
        <form className="flex flex-wrap items-center gap-2" onSubmit={(event) => { event.preventDefault(); onRegenerate(prompt.trim()); setPrompt(""); }}>
          <input value={prompt} maxLength={2000} onChange={(e) => setPrompt(e.target.value)} aria-label="What to change" placeholder="Optional: what should change? e.g. shorten the timeline to 8 weeks." className="h-10 min-w-0 flex-1 rounded-xl border border-[#d5def5] px-3 text-[13px] font-medium outline-none focus:border-[#0a3df5]" />
          <button type="submit" disabled={working} className={PRIMARY}>
            {working ? <LoaderCircle size={18} className="animate-spin" aria-hidden /> : <Sparkles size={18} aria-hidden />}
            {working ? "Writing…" : "Regenerate"}
          </button>
        </form>
      </div>
    </dialog>
  );
}
