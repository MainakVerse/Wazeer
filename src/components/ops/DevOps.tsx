"use client";

import {
  ArrowRight, Box as Cube, CalendarDays, ChevronRight, CircleCheck, Clock, CodeXml, Layers, List, Play, RefreshCw, Rocket,
  Settings, SquareCheckBig, TriangleAlert, Zap, Infinity as InfinityIcon, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Fragment, useState, type ReactNode } from "react";
import { Chip, Frame, Intro, PANEL } from "@/components/analysis/Frame";
import { CELL, Picker, StatusPill } from "@/components/board/Board";
import { Export } from "@/components/workspace/Panels";
import { RecordDialog, type Editing } from "@/components/workspace/RecordDialog";
import { RowButtons } from "@/components/workspace/RecordsBoard";
import { send, useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { day, sum, today } from "@/lib/figures";
import { KINDS } from "@/lib/records";
import type { Entry } from "@/types/workspace";
import { ServerStack } from "./icons";
import { PERIODS, since } from "./period";

/** [name, icon] */
const STAGES = [["Code Push", CodeXml], ["Build", Play], ["Test", SquareCheckBig], ["Deploy", Cube]] as const;

const ENVIRONMENTS = [["Production", "bg-[#0a7a1f]"], ["Staging", "bg-[#f58a00]"], ["Development", "bg-[#0646f5]"]] as const;

const TABS = ["All", "Success", "In Progress", "Failed"] as const;
const CONTROL = "flex h-12 cursor-pointer items-center gap-2 rounded-xl border border-[#e0e6f8] bg-white px-4 text-[15px] font-bold shadow-[0_3px_10px_rgba(40,70,170,.1)]";

function Card({ title, icon: Icon, className = "", children }: { title: string; icon: LucideIcon; className?: string; children: ReactNode }) {
  return (
    <section className={`${PANEL} flex min-w-0 flex-col gap-3 p-4 ${className}`}>
      <h2 className="flex items-center gap-2 text-[17px] font-bold"><Icon size={24} aria-hidden />{title}</h2>
      {children}
    </section>
  );
}

export function DevOps() {
  const { data, error, reload } = useWorkspace();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState("Last 30 Days");
  const [editing, setEditing] = useState<Editing | null>(null);
  if (!data) return <Waiting title="DevOps" error={error} />;

  const from = since(period);
  const project = (id: number | null) => data.projects.find((p) => p.id === id)?.name ?? "—";
  const deployments = data.records
    .filter((r) => r.kind === "deployment" && String(r.data.date) >= from)
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)) || b.id - a.id);
  const q = query.trim().toLowerCase();
  const rows = deployments.filter((d) => (tab === "All" || d.data.status === tab) && `${Object.values(d.data).join(" ")} ${project(d.projectId)}`.toLowerCase().includes(q));
  const succeeded = deployments.filter((d) => d.data.status === "Success").length;
  const failed = deployments.filter((d) => d.data.status === "Failed").length;
  const timed = deployments.filter((d) => d.data.minutes !== "" && d.data.minutes !== undefined);
  const kpis = [
    [Rocket, "bg-[#e3edff] text-[#0a46e0]", String(deployments.length), "Total Deployments"],
    [CircleCheck, "bg-[#e2f4e6] text-[#0a7a1f]", succeeded + failed ? `${((succeeded / (succeeded + failed)) * 100).toFixed(1)}%` : "—", "Deployment Success"],
    [Clock, "bg-[#e3edff] text-[#0a46e0]", timed.length ? `${(sum(timed, (d) => Number(d.data.minutes)) / timed.length).toFixed(1)} min` : "—", "Avg. Deployment Time"],
    [TriangleAlert, "bg-[#fbdfe2] text-[#d90f1f]", String(failed), "Failed Deployments"],
    [ServerStack, "bg-[#e3edff] text-[#0a46e0]", String(new Set(deployments.map((d) => d.data.title)).size), "Services Deployed"],
  ] as const;
  const latest = deployments[0];
  const open = (entry?: Entry) =>
    setEditing({
      title: entry ? `Edit ${entry.data.title}` : "Trigger Deployment",
      fields: KINDS.deployment,
      initial: entry ? { ...entry.data, projectId: entry.projectId } : { date: today() },
      url: entry ? `/api/records/${entry.id}` : "/api/records",
      method: entry ? "PATCH" : "POST",
      extra: { kind: "deployment" },
    });
  const remove = async (entry: Entry) => {
    if (!window.confirm(`Delete "${entry.data.title}"? This cannot be undone.`)) return;
    const problem = await send(`/api/records/${entry.id}`, "DELETE");
    if (problem) window.alert(problem);
    await reload();
  };

  return (
    <Frame title="DevOps">
      <Intro text="Monitor deployments, pipelines and infrastructure health." placeholder="Search deployments..." query={query} onQuery={setQuery} action="Trigger Deployment" onAction={() => open()}>
        <div className="mr-auto flex flex-wrap gap-3">
          {TABS.map((value) => <Chip key={value} on={tab === value} onClick={() => setTab(value)}>{value} ({value === "All" ? deployments.length : deployments.filter((d) => d.data.status === value).length})</Chip>)}
        </div>
        <Picker icon={CalendarDays} label="Period" all="All Time" options={PERIODS} value={period} onChange={setPeriod} />
        <button type="button" onClick={() => void reload()} className={CONTROL}><RefreshCw size={20} aria-hidden />Refresh</button>
      </Intro>

      <div className="grid shrink-0 grid-cols-2 gap-3 lg:grid-cols-5">
        {kpis.map(([Icon, colours, value, label]) => (
          <div key={label} className={`${PANEL} flex items-center gap-3 p-3`}>
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${colours}`}><Icon size={28} aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <p className="text-[22px] font-bold leading-tight">{value}</p>
              <p className="truncate text-[13px] font-medium">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid shrink-0 gap-3 lg:grid-cols-[2fr_1.3fr_1fr]">
        <Card title="CI/CD Pipeline Overview" icon={InfinityIcon}>
          <div className="flex flex-1 items-center justify-between">
            {STAGES.map(([name, Icon], i) => (
              <Fragment key={name}>
                {i > 0 && <ArrowRight size={28} className="text-[#7c97e8]" aria-hidden />}
                <div className="text-center">
                  <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#9dbcf8] bg-[#e3edff] text-[#0a46e0]">
                    <Icon size={30} aria-hidden />
                  </span>
                  <p className="mt-2 text-[14px] font-bold">{name}</p>
                  <p className="text-[13px] font-medium">{!latest ? "Not run" : name === "Deploy" ? latest.data.status : latest.data.date ? day(String(latest.data.date)) : ""}</p>
                </div>
              </Fragment>
            ))}
          </div>
        </Card>
        <Card title="Environment Status" icon={Layers}>
          <ul className="flex flex-1 flex-col justify-around divide-y divide-[#e4e9f8] text-[13px] font-medium">
            {ENVIRONMENTS.map(([name, dot]) => {
              const last = deployments.find((d) => d.data.environment === name);
              const risk = last?.data.status === "Failed";
              return (
                <li key={name}>
                  <button type="button" onClick={() => setQuery(name)} title={`Show ${name} deployments`} className="flex w-full cursor-pointer items-center gap-3 py-2 text-left hover:bg-[#f8faff]">
                    <span className={`h-3 w-3 rounded-full ${dot}`} />
                    <span className="mr-auto text-[14px] font-bold">{name}</span>
                    <span className={`inline-flex h-8 items-center rounded-xl px-2.5 font-bold ${!last ? "bg-[#e8ecf6] text-[#3a477f]" : risk ? "bg-[#fff3df] text-[#9a5200]" : "bg-[#e6f6e8] text-[#0b6b14]"}`}>{!last ? "No data" : risk ? "At Risk" : "Healthy"}</span>
                    <span className="tabular-nums">{last?.data.version ?? "—"}</span>
                    <ChevronRight size={18} className="text-[#0a3df5]" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card title="Quick Actions" icon={Zap}>
          <button type="button" onClick={() => { setTab("In Progress"); setQuery(""); }} className={`${CONTROL} justify-center`}><List size={18} aria-hidden />View Running</button>
          <Export name="deployments" rows={[["Date", "Service", "Project", "Version", "Environment", "Status", "Minutes"], ...deployments.map((d) => [d.data.date, d.data.title, project(d.projectId), d.data.version, d.data.environment, d.data.status, d.data.minutes])]} />
          <Link href="/project-management" className={`${CONTROL} justify-center`}><Settings size={18} aria-hidden />View Projects</Link>
        </Card>
      </div>

      <div className="grid min-h-[250px] flex-1 gap-3 lg:grid-cols-[2.4fr_1fr]">
        <Card title="Recent Deployments" icon={Cube} className="min-h-0">
          <div className="min-h-0 flex-1 overflow-auto rounded-xl border border-[#e4e9f8]">
            <table aria-label="Recent deployments" className="w-full whitespace-nowrap text-left text-[13px] font-medium leading-tight">
              <thead className="sticky top-0 bg-[#04277c] text-white">
                <tr>
                  {["Date", "Service", "Project", "Version", "Environment", "Status", "Duration", "Actions"].map((name) => (
                    <th key={name} scope="col" className="h-10 border-l border-white/20 px-2 py-0 font-bold first:border-l-0">{name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id} className="border-t border-[#e4e9f8] hover:bg-[#f8faff]">
                    <td className={CELL}>{day(String(d.data.date))}</td>
                    <th scope="row" className={`${CELL} text-[14px] font-bold`}>{d.data.title}</th>
                    <td className={CELL}>{project(d.projectId)}</td>
                    <td className={CELL}>{d.data.version}</td>
                    <td className={CELL}>{d.data.environment}</td>
                    <td className={CELL}><StatusPill status={String(d.data.status)} /></td>
                    <td className={CELL}>{d.data.minutes === "" ? "—" : `${d.data.minutes} min`}</td>
                    <td className={`${CELL} text-center`}><RowButtons name={String(d.data.title)} onEdit={() => open(d)} onDelete={() => void remove(d)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p role="status" className="p-6 text-center text-[13px] font-medium">{deployments.length ? "No deployments match." : "No deployments yet."}</p>}
          </div>
        </Card>
        <Card title="Recent Activity" icon={Clock} className="min-h-0">
          {deployments.length === 0 ? (
            <p role="status" className="text-center text-[13px] font-medium">No activity yet.</p>
          ) : (
            <ol className="ml-1.5 flex flex-1 flex-col justify-around border-l-2 border-[#9dbcf8]">
              {deployments.slice(0, 3).map((d) => (
                <li key={d.id} className="relative pl-5 text-[13px] font-medium">
                  <span className="absolute -left-[8px] top-0.5 h-3.5 w-3.5 rounded-full bg-[#0a3df5]" />
                  <p>{day(String(d.data.date))}</p>
                  <p className="text-[14px] font-bold">{d.data.title}: {d.data.status}</p>
                  <p>{d.data.version} on {d.data.environment}</p>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
      {editing && (
        <RecordDialog editing={editing} data={data} onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            const problem = await send(editing.url, editing.method, values);
            if (!problem) await reload();
            return problem;
          }} />
      )}
    </Frame>
  );
}
