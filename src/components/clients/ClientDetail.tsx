"use client";

import { ArrowRight, Building2, Check, ChevronRight, ListChecks, Lock, NotebookPen, Paperclip, Search, SquareArrowOutUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Frame, Tabs } from "@/components/analysis/Frame";
import { Attachments, Notes } from "@/components/clients/Documents";
import { FormModal, type Form } from "@/components/clients/FormModal";
import { Questionnaire } from "@/components/clients/Questionnaire";
import { Research } from "@/components/clients/Research";
import { day, PRIMARY, useChange } from "@/components/clients/shared";
import { StartIntake } from "@/components/clients/StartIntake";
import type { ClientDetails } from "@/types/client";

const TABS = [["Research", Search], ["Questionnaire", ListChecks], ["Notes", NotebookPen], ["Attachments", Paperclip]] as const;

function Body({ client }: { client: ClientDetails }) {
  const change = useChange(client.id);
  const [tab, setTab] = useState<string>("Research");
  const [form, setForm] = useState<Form | null>(null);
  const [starting, setStarting] = useState(false);

  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        {client.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- inline SVG, nothing to optimise
          <img src={`data:image/svg+xml,${encodeURIComponent(client.logo)}`} alt="" width={56} height={56} className="shrink-0" />
        ) : (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#e3ebff] text-[#0a3df5]"><Building2 size={30} aria-hidden /></span>
        )}
        <div className="mr-auto min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[11px] font-medium">
            <Link href="/client-research" prefetch className="hover:underline">Client Research</Link>
            <ChevronRight size={12} aria-hidden />
            <span aria-current="page" className="font-bold">{client.name}</span>
          </nav>
          <h2 className="font-heading text-[22px] font-bold leading-tight">{client.name}</h2>
          <p className="flex flex-wrap items-center gap-x-3 text-[13px] font-medium">
            {client.sector && <span>{client.sector}</span>}
            {client.website && (
              <a href={client.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-bold text-[#0a3df5] underline underline-offset-2">
                {new URL(client.website).hostname} <SquareArrowOutUpRight size={13} aria-hidden />
              </a>
            )}
            {client.engagement && <span>Engagement: <b>{client.engagement}</b></span>}
            <span className="text-[#4a567f]">Updated {day(client.updatedAt)} by {client.updatedBy}</span>
          </p>
        </div>
        <button type="button" aria-pressed={client.reviewed} disabled={Boolean(change.busy)} onClick={() => change.run("review", { action: "review" })} className={`flex h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-[14px] font-bold ${client.reviewed ? "border-[#bfe8ca] bg-[#e2f5e3] text-[#0b6b14]" : "border-[#f7e6bf] bg-[#ffefdc] text-[#9a4a00]"}`}>
          <Check size={17} aria-hidden /> {client.reviewed ? "Reviewed" : "Draft"}
        </button>
        <span className="flex h-10 items-center gap-2 rounded-full border border-[#dfe5f6] bg-white px-4 text-[14px] font-bold"><Lock size={16} aria-hidden /> Internal only</span>
        {client.intakeId ? (
          <Link href={`/intake/${client.intakeId}`} className={PRIMARY}><ArrowRight size={18} aria-hidden /> View Intake</Link>
        ) : (
          <button type="button" onClick={() => setStarting(true)} className={PRIMARY}><ArrowRight size={18} aria-hidden /> Start Intake</button>
        )}
      </div>

      <Tabs tabs={TABS} active={tab} onChange={setTab} />
      {change.error && <p role="alert" className="shrink-0 text-[13px] font-bold text-[#c00d1e]">{change.error}</p>}

      {tab === "Research" ? <Research client={client} change={change} openForm={setForm} />
        : tab === "Questionnaire" ? <Questionnaire client={client} change={change} />
        : tab === "Notes" ? <Notes client={client} change={change} openForm={setForm} />
        : <Attachments client={client} change={change} />}

      {form && <FormModal form={form} onClose={() => setForm(null)} />}
      {starting && <StartIntake client={client} onClose={() => setStarting(false)} />}
    </>
  );
}

/** Without a client it is the page's loading state. */
export function ClientDetail({ client }: { client?: ClientDetails }) {
  return (
    <Frame title="Client Research">
      {client ? <Body client={client} /> : <p role="status" className="p-6 text-center text-[13px] font-medium">Loading client…</p>}
    </Frame>
  );
}
