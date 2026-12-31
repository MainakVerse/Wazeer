"use client";

import {
  Bell, Blocks, Building2, Check, Clock, Copy, Database, FileText, FolderOpen, Gauge, Globe, Handshake, House,
  IndianRupee, Info, Layers, MapPin, Pencil, Puzzle, Rocket, ShieldCheck, ShieldPlus, SlidersHorizontal,
  Activity, Download, Users, Zap, type LucideIcon,
} from "lucide-react";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Frame, PANEL, Tabs } from "@/components/analysis/Frame";
import { Board, CELL, DateCell, Stats, StatusPill } from "@/components/board/Board";
import { Mark } from "@/components/hero/primitives";
import { RecordsBoard } from "@/components/workspace/RecordsBoard";
import { send, useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { day } from "@/lib/figures";
import { GENERAL, optionsFor, SECTIONS, type Option } from "@/lib/preferences";
import type { Saved, Workspace } from "@/types/workspace";

const TABS = [
  ["General", House], ["Organization", Building2], ["Users & Roles", Users], ["Access & Security", ShieldPlus],
  ["Integrations", Puzzle], ["Notifications", Bell], ["Automation", Zap], ["Data & Privacy", Database],
  ["Audit & Logs", FileText], ["Advanced", SlidersHorizontal],
] as const;

/** [icon, title, detail, saved field] */
const PREFERENCES = [
  [ShieldCheck, "Enable AI assistant across workspace", "Allow Wazeer AI in projects, finance, legal and operations.", "assistant"],
  [Building2, "Show financial values to all project members", "If disabled, only Finance, Admin and Project Owner can view.", "showFinancials"],
  [Blocks, "Enable cross-project resource pooling", "Allow allocation of people and assets across projects.", "pooling"],
  [Gauge, "Auto-calculate project financials (margin, variance, etc.)", "Keep finance metrics updated in real time.", "autoFinancials"],
  [Rocket, "Enable advanced analytics and insights", "Generate predictive and operational insights.", "analytics"],
] as const;

const BOX = "flex h-10 items-center gap-2.5 rounded-lg border border-[#d5def5] bg-white px-3 focus-within:border-[#0a3df5]";
const INPUT = "min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none";
const BUTTON = "flex h-11 cursor-pointer items-center gap-3 rounded-xl px-8 text-[17px] font-bold";

function Card({ title, icon: Icon, className = "", children }: { title: string; icon: LucideIcon; className?: string; children: ReactNode }) {
  return (
    <section className={`${PANEL} flex min-w-0 flex-col gap-2 px-4 py-3 ${className}`}>
      <h2 className="flex items-center gap-3 border-b border-[#e4e9f8] pb-2 text-[17px] font-bold"><Icon size={24} aria-hidden />{title}</h2>
      {children}
    </section>
  );
}

function Label({ text, required, className = "", children }: { text: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 text-[13px] font-bold ${className}`}>
      <span>{text}{required && <span className="text-[#d90f1f]"> *</span>}</span>
      {children}
    </label>
  );
}

function Input({ icon: Icon, children, ...input }: ComponentProps<"input"> & { icon?: LucideIcon; children?: ReactNode }) {
  return (
    <span className={BOX}>
      <input className={INPUT} {...input} />
      {Icon && <Icon size={19} aria-hidden />}
      {children}
    </span>
  );
}

function Select({ icon: Icon, options, ...select }: { icon?: LucideIcon; options: readonly string[] } & ComponentProps<"select">) {
  return (
    <span className={BOX}>
      {Icon && <Icon size={19} className="shrink-0" aria-hidden />}
      <select className={`${INPUT} cursor-pointer`} {...select}>{options.map((option) => <option key={option}>{option}</option>)}</select>
    </span>
  );
}

function Switch({ label, on, name }: { label: string; on: boolean; name: string }) {
  return (
    <input type="checkbox" role="switch" name={name} aria-label={label} defaultChecked={on} className="relative h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-[#a9b4d4] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform checked:bg-[#0a3df5] checked:after:translate-x-5" />
  );
}

/** A tab's form. Discard puts every field back to what was last saved. */
function SettingsForm({ tab, saved, reload, extra, children }: { tab: string; saved: Saved[string]; reload: () => Promise<void>; extra?: ReactNode; children: ReactNode }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      // A new key after saving makes the new values the ones Discard returns to.
      key={JSON.stringify(saved)}
      className="flex flex-1 flex-col gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        const inputs = event.currentTarget.elements;
        const data = Object.fromEntries(optionsFor(tab)!.map((o) => {
          const input = inputs.namedItem(o.key) as HTMLInputElement | null;
          return [o.key, o.type === "switch" ? input?.checked : input?.value];
        }));
        setBusy(true);
        const failed = await send("/api/settings", "PUT", { tab, data });
        if (!failed) await reload();
        setBusy(false);
        setMessage(failed ?? "Saved.");
      }}
      onChange={() => setMessage("")}
    >
      {children}
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-3">
        <p role="status" className="mr-auto text-[14px] font-bold">{message}</p>
        {extra}
        <button type="reset" className={`${BUTTON} border border-[#d5def5] bg-white hover:bg-[#eef3fe]`}>Discard Changes</button>
        <button type="submit" disabled={busy} className={`${BUTTON} bg-[#0a3df5] text-white shadow-[0_6px_16px_rgba(10,61,245,.3)] hover:brightness-110 disabled:opacity-60`}><Check size={22} aria-hidden />{busy ? "Saving…" : "Save Settings"}</button>
      </div>
    </form>
  );
}

function Preference({ option, value }: { option: Option; value: string | number | boolean }) {
  const { key, label, detail, type, options } = option;
  if (type === "switch")
    return (
      <div className="flex items-center gap-4 border-b border-[#eef1fb] py-2 last:border-0">
        <span className="min-w-0 flex-1 leading-snug">
          <span className="block text-[14px] font-bold">{label}</span>
          <span className="block text-[12.5px] font-medium text-[#3a477f]">{detail}</span>
        </span>
        <Switch label={label} name={key} on={value === true} />
      </div>
    );
  return (
    <Label text={label}>
      {type === "select" ? <Select name={key} defaultValue={String(value)} options={options!} /> : <Input name={key} type={type} min={0} maxLength={300} defaultValue={String(value)} />}
    </Label>
  );
}

/** Everything in the workspace as a file; client names and emails can be masked. */
function download({ projects, records, settings }: Workspace) {
  const mask = settings["Data & Privacy"]?.masking !== false;
  const data = mask
    ? { projects: projects.map((p) => ({ ...p, client: `Client ${p.clientId}` })), records: records.map((r) => (r.kind === "member" ? { ...r, data: { ...r.data, title: `Member ${r.id}`, email: "" } } : r)), settings }
    : { projects, records, settings };
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  link.download = "wazeer-workspace.json";
  link.click();
  URL.revokeObjectURL(link.href);
}

export function Settings() {
  const { data, error, reload } = useWorkspace();
  const [tab, setTab] = useState<string>("General");
  if (!data) return <Waiting title="Settings" error={error} />;
  const tabs = <Tabs tabs={TABS} active={tab} onChange={setTab} />;

  if (tab === "Users & Roles") {
    const members = data.records.filter((r) => r.kind === "member");
    const role = (name: string) => String(members.filter((m) => m.data.role === name).length);
    return (
      <RecordsBoard title="Settings" kind="member" data={data} reload={reload} subtitle="The team that owns intakes, logs time and handles obligations." searchHint="Search people..." noun="members" action="Invite Member" tabs={["Active", "Invited", "Suspended"]}
        between={<>{tabs}<Stats stats={[
          [Users, String(members.length), "Members", "", "#0b47e8", "#e3edff"],
          [ShieldCheck, role("Admin"), "Admins", "", "#4a22d4", "#eeeafd"],
          [IndianRupee, role("Finance"), "Finance", "", "#0a7a1f", "#e6f5e8"],
          [FileText, role("Legal"), "Legal", "", "#b45f00", "#fff3e2"],
          [Handshake, role("Project Owner"), "Project Owners", "", "#0b47e8", "#e3edff"],
        ]} /></>} />
    );
  }

  if (tab === "Audit & Logs") {
    const rows = data.records.filter((r) => r.kind === "audit").reverse().map((r) => ({
      id: r.id, title: String(r.data.title), actor: String(r.data.actor), at: String(r.data.at), status: String(r.data.title).split(" ")[0],
    }));
    return (
      <Board title="Settings" subtitle="Every change made in Finance, Legal and Settings." searchHint="Search the log..." noun="events" action="" between={tabs}
        rows={rows} text={(r) => `${r.title} ${r.actor}`} tabs={["All", "Added", "Updated", "Deleted", "Saved", "Generated"]}
        columns={[{ label: "Event", sort: (r) => r.title }, { label: "Type" }, { label: "By", sort: (r) => r.actor }, { label: "When", sort: (r) => r.at }]}
        rowActions={() => null}
        cells={(r) => (
          <>
            <td className={`${CELL} font-bold`}>{r.title}</td>
            <td className={CELL}><StatusPill status={r.status} icon={Activity} /></td>
            <td className={CELL}>{r.actor}</td>
            <td className={CELL}><DateCell>{`${day(r.at)}, ${new Date(r.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`}</DateCell></td>
          </>
        )} />
    );
  }

  const saved: Saved[string] = { ...Object.fromEntries((optionsFor(tab) ?? []).map((o) => [o.key, o.value])), ...data.settings[tab] };
  const field = (key: string) => ({ name: key, defaultValue: String(saved[key]) });
  const choice = (key: string) => ({ ...field(key), options: GENERAL.find((o) => o.key === key)!.options! });
  const toggle = (key: string) => ({ name: key, on: saved[key] === true });
  const Icon = TABS.find(([name]) => name === tab)![1];

  return (
    <Frame title="Settings">
      <p className="shrink-0 text-[17px] font-medium">Manage platform configuration, security, integrations and governance for your workspace.</p>
      {tabs}
      {tab === "General" ? (
        <SettingsForm key="General" tab="General" saved={saved} reload={reload}>
          <div className="grid gap-3 lg:grid-cols-2">
            <Card title="Workspace Details" icon={Building2}>
              <div className="flex gap-5">
                <div className="relative h-[116px] w-[116px] shrink-0 rounded-xl bg-[#e8eefe]">
                  {data.settings.Logo ? (
                    // eslint-disable-next-line @next/next/no-img-element -- a data URL, nothing to optimise
                    <img src={String(data.settings.Logo.image)} alt="Workspace logo" className="h-full w-full rounded-xl object-contain" />
                  ) : (
                    <Mark x={26} y={34} w={64} />
                  )}
                  <label title="Change workspace logo" className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d5def5] bg-white focus-within:border-[#0a3df5]">
                    <Pencil size={17} aria-hidden />
                    <input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Change workspace logo" className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        if (file.size > 140_000) return window.alert("Use an image under 140 KB.");
                        const reader = new FileReader();
                        reader.onload = async () => {
                          const failed = await send("/api/settings", "PUT", { tab: "Logo", data: { image: reader.result } });
                          if (failed) window.alert(failed);
                          else await reload();
                        };
                        reader.readAsDataURL(file);
                      }} />
                  </label>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Label text="Workspace Name" required><Input {...field("workspace")} required /></Label>
                  <Label text="Workspace Slug" required>
                    <Input {...field("slug")} required>
                      <button type="button" aria-label="Copy slug" title="Copy slug" onClick={(e) => navigator.clipboard.writeText((e.currentTarget.form!.elements.namedItem("slug") as HTMLInputElement).value)} className="cursor-pointer"><Copy size={18} aria-hidden /></button>
                    </Input>
                  </Label>
                  <p className="text-[13px] font-medium text-[#3a477f]">https://app.wazeer.ai/{String(saved.slug)}</p>
                </div>
              </div>
            </Card>
            <Card title="Company Information" icon={Info}>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                <Label text="Company Name" required><Input {...field("company")} required /></Label>
                <Label text="Industry"><Select {...choice("industry")} /></Label>
                <Label text="GSTIN / PAN"><Input {...field("gstin")} /></Label>
                <Label text="Registered Address"><Input {...field("address")} icon={MapPin} /></Label>
              </div>
            </Card>
          </div>

          <div className="grid flex-1 gap-3 lg:grid-cols-[minmax(0,1.17fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-3">
              <Card title="Regional & Localization" icon={Globe}>
                <div className="grid grid-cols-3 gap-3">
                  <Label text="Default Language"><Select icon={Globe} {...choice("language")} /></Label>
                  <Label text="Currency"><Select icon={IndianRupee} {...choice("currency")} /></Label>
                  <Label text="Time Zone"><Select icon={Clock} {...choice("zone")} /></Label>
                </div>
              </Card>
              <Card title="Platform Settings" icon={Layers} className="flex-1">
                <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                  <Label text="Default Project Template"><Select icon={FolderOpen} {...choice("template")} /></Label>
                  <Label text="Default Engagement Type"><Select icon={Handshake} {...choice("engagement")} /></Label>
                  <Label text="Default Contract Type"><Select icon={FileText} {...choice("contract")} /></Label>
                  <Label text="Project ID Prefix"><Input {...field("prefix")} /></Label>
                  <div className="flex flex-col items-start gap-1 text-[13px]">
                    <span className="font-bold">Auto Numbering</span>
                    <Switch label="Auto Numbering" {...toggle("numbering")} />
                    <span className="font-medium text-[#3a477f]">Example: PRJ-2026-001</span>
                  </div>
                  <Label text="Default Project Duration (Months)"><Input type="number" min={1} {...field("duration")} /></Label>
                </div>
              </Card>
            </div>
            <Card title="Workspace Preferences" icon={SlidersHorizontal}>
              <ul className="flex flex-1 flex-col divide-y divide-[#e4e9f8]">
                {PREFERENCES.map(([Icon, title, detail, key]) => (
                  <li key={title} className="flex flex-1 items-center gap-4 py-2">
                    <Icon size={23} className="shrink-0" aria-hidden />
                    <span className="min-w-0 flex-1 leading-snug">
                      <span className="block text-[14px] font-bold">{title}</span>
                      <span className="block text-[12.5px] font-medium text-[#3a477f]">{detail}</span>
                    </span>
                    <Switch label={title} {...toggle(key)} />
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </SettingsForm>
      ) : (
        <SettingsForm key={tab} tab={tab} saved={saved} reload={reload}
          extra={tab === "Data & Privacy" && <button type="button" onClick={() => download(data)} className={`${BUTTON} border border-[#d5def5] bg-white hover:bg-[#eef3fe]`}><Download size={20} aria-hidden />Export Workspace</button>}>
          <div className="grid flex-1 content-start gap-3 lg:grid-cols-2">
            {SECTIONS[tab].map(([title, options]) => (
              <Card key={title} title={title} icon={Icon}>
                {options.map((option) => <Preference key={option.key} option={option} value={saved[option.key]} />)}
              </Card>
            ))}
          </div>
        </SettingsForm>
      )}
    </Frame>
  );
}
