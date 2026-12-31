"use client";

import {
  Building2, Check, CodeXml, FileText, Info, Layers, Link as LinkIcon, Megaphone, MessageCircleQuestionMark, Pencil, Plus, RefreshCw,
  SquareArrowOutUpRight, Trash2, TriangleAlert, UsersRound, type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { PANEL } from "@/components/analysis/Frame";
import type { Form } from "@/components/clients/FormModal";
import { day, IconButton, SECONDARY, type Change } from "@/components/clients/shared";
import { LISTS, type ClientDetails, type SectionKey } from "@/types/client";

const CARDS: [SectionKey, string, LucideIcon][] = [
  ["overview", "Company Overview", Building2],
  ["products", "Products & Business Model", Layers],
  ["developments", "Recent Developments", Megaphone],
  ["problems", "Likely Problems", TriangleAlert],
  ["technology", "Technology in Use", CodeXml],
  ["questions", "Questions to Ask in the Meeting", MessageCircleQuestionMark],
];

// Every box is one cell of a three by six grid: the sections take two rows, the side lists three.
const BOX = `${PANEL} flex min-h-0 min-w-0 flex-col p-3`;

function isOld(iso: string) {
  const limit = new Date();
  limit.setFullYear(limit.getFullYear() - 1);
  return Boolean(iso) && new Date(iso) < limit;
}

function Side({ icon: Icon, title, onAdd, empty, children }: { icon: LucideIcon; title: string; onAdd: () => void; empty: boolean; children: ReactNode }) {
  return (
    <section className={`${BOX} lg:col-start-3 lg:row-span-3`}>
      <div className="flex shrink-0 items-center gap-2 pb-1">
        <Icon size={20} aria-hidden />
        <h3 className="mr-auto text-[15px] font-bold">{title}</h3>
        <button type="button" onClick={onAdd} className={SECONDARY}><Plus size={15} aria-hidden /> Add</button>
      </div>
      {empty ? <p className="m-auto text-[13px] font-medium text-[#56628c]">None yet.</p> : <ul className="min-h-0 flex-1 divide-y divide-[#e6ecf9] overflow-auto">{children}</ul>}
    </section>
  );
}

export function Research({ client, change, openForm }: { client: ClientDetails; change: Change; openForm: (form: Form) => void }) {
  const { run, busy } = change;

  const edit = (key: SectionKey, title: string) => {
    const value = client[key];
    openForm({
      title: `Edit ${title}`,
      fields: [{ key: "text", label: LISTS.includes(key) ? "One point on each line" : title, type: "textarea", value: Array.isArray(value) ? value.join("\n") : value }],
      submit: (v) => change.change({ action: "edit-section", section: key, text: v.text }),
    });
  };

  return (
    <div role="tabpanel" aria-label="Research" className="grid grid-cols-1 gap-3 lg:min-h-0 lg:flex-1 lg:grid-flow-row-dense lg:grid-cols-3 lg:grid-rows-6">
      {CARDS.map(([key, title, Icon], i) => {
        const value = client[key];
        const lines = Array.isArray(value) ? value : value ? [value] : [];
        const source = client.sources.find((s) => s.section === key);
        const approved = client.approved.includes(key);
        return (
          <section key={key} className={`${BOX} lg:row-span-2 ${i % 2 ? "lg:col-start-2" : "lg:col-start-1"} ${approved ? "!border-[#9fd8ad]" : ""}`}>
            <div className="flex shrink-0 items-center gap-1.5">
              <Icon className="shrink-0 text-[#0a3df5]" size={20} aria-hidden />
              <h3 title={title} className="mr-auto min-w-0 truncate text-[15px] font-bold">{title}</h3>
              <IconButton icon={Pencil} label={`Edit ${title}`} onClick={() => edit(key, title)} />
              <IconButton icon={Check} label={approved ? `Remove approval of ${title}` : `Approve ${title}`} on={approved} onClick={() => run(`approve ${key}`, { action: "approve", section: key })} />
              <IconButton icon={RefreshCw} label={`Search again for ${title}`} spin={busy === key} disabled={Boolean(busy)} onClick={() => run(key, { action: "regenerate", section: key })} />
              <IconButton icon={Trash2} label={`Clear ${title}`} disabled={!lines.length} onClick={() => confirm(`Clear "${title}"?`) && run(`clear ${key}`, { action: "clear", section: key })} />
            </div>
            <div className="mt-2 min-h-0 flex-1 overflow-auto text-[13px] font-medium leading-[19px]">
              {!lines.length ? <p className="text-[#56628c]">Nothing found. Add it with Edit, or search again.</p>
                : LISTS.includes(key) ? <ul className="list-disc pl-4">{lines.map((line, n) => <li key={n}>{line}</li>)}</ul>
                : <p>{lines[0]}</p>}
            </div>
            {(source || client.assumptions.includes(key)) && (
              <div className="flex shrink-0 items-center gap-1.5 pt-2 text-[11px] font-medium">
                {source && (
                  <>
                    <SquareArrowOutUpRight className="shrink-0" size={13} aria-hidden />
                    <a href={source.url} target="_blank" rel="noreferrer" title={source.title} className="min-w-0 truncate font-bold text-[#0a3df5] underline underline-offset-2">{source.title}</a>
                    <span className="shrink-0 text-[#4a567f]">({day(source.date)})</span>
                    {isOld(source.date) && <span className="shrink-0 rounded-md bg-[#fde4e6] px-1.5 py-0.5 font-bold text-[#c00d1e]">&gt; 12 months old</span>}
                  </>
                )}
                {client.assumptions.includes(key) && (
                  <span className="ml-auto flex shrink-0 items-center gap-1 rounded-md bg-[#fdecc0] px-1.5 py-0.5 font-bold text-[#7a4b00]"><Info size={12} aria-hidden /> Assumption</span>
                )}
              </div>
            )}
          </section>
        );
      })}

      <Side
        icon={UsersRound}
        title={`Meeting Contacts (${client.contacts.length})`}
        empty={!client.contacts.length}
        onAdd={() => openForm({
          title: "Add contact",
          fields: [{ key: "name", label: "Name" }, { key: "role", label: "Role", required: true }],
          submit: (v) => change.change({ action: "add-contact", ...v }),
        })}
      >
        {client.contacts.map((contact) => (
          <li key={`${contact.name}|${contact.role}`} className="flex items-center gap-2.5 py-1.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d9d3fb] text-[13px] font-bold text-[#2b12c9]">
              {(contact.name || contact.role).split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <span className="mr-auto min-w-0 leading-tight">
              <span className="block truncate text-[13px] font-bold">{contact.name || contact.role}</span>
              {contact.name && <span className="block truncate text-[11px] font-medium">{contact.role}</span>}
            </span>
            <IconButton icon={Trash2} label={`Remove ${contact.name || contact.role}`} onClick={() => confirm("Remove this contact?") && run("contact", { action: "remove-contact", item: `${contact.name}|${contact.role}` })} />
          </li>
        ))}
      </Side>

      <Side
        icon={LinkIcon}
        title={`Sources (${client.sources.length})`}
        empty={!client.sources.length}
        onAdd={() => openForm({
          title: "Add source",
          fields: [{ key: "title", label: "Title", required: true }, { key: "url", label: "Web link", required: true }, { key: "date", label: "Published on", type: "date" }],
          submit: (v) => change.change({ action: "add-source", ...v }),
        })}
      >
        {client.sources.map((source) => (
          <li key={source.url} className="flex items-center gap-2 py-1.5">
            <FileText className="shrink-0" size={17} aria-hidden />
            <div className="mr-auto min-w-0 leading-tight">
              <p title={source.title} className="truncate text-[13px] font-bold">{source.title}</p>
              <p className={`text-[11px] font-medium ${isOld(source.date) ? "text-[#c00d1e]" : "text-[#4a567f]"}`}>{day(source.date)}{isOld(source.date) && " · over 12 months old"}</p>
            </div>
            <a href={source.url} target="_blank" rel="noreferrer" aria-label={`Open ${source.title}`} className="shrink-0 text-[#0a3df5]"><SquareArrowOutUpRight size={16} aria-hidden /></a>
            <IconButton icon={Trash2} label={`Remove ${source.title}`} onClick={() => confirm("Remove this source?") && run("source", { action: "remove-source", item: source.url })} />
          </li>
        ))}
      </Side>
    </div>
  );
}
