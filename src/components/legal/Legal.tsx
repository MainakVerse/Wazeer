"use client";

import {
  Building2, CalendarDays, ChartNoAxesColumn, CircleCheck, Clock, FileText, Folder, Gavel, IndianRupee,
  Layers, ShieldCheck, TriangleAlert,
} from "lucide-react";
import { useState } from "react";
import { Frame } from "@/components/analysis/Frame";
import { Board, CELL, Picker, Stats, ProjectName, StatusPill, type Stat } from "@/components/board/Board";
import { AiPanel, Card, Export, MiniTable } from "@/components/workspace/Panels";
import { RecordDialog, type Editing } from "@/components/workspace/RecordDialog";
import { RecordsBoard, RowButtons } from "@/components/workspace/RecordsBoard";
import { send, useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { day, legal, rupees, short, statusOf, sum } from "@/lib/figures";
import { KINDS } from "@/lib/records";

/** The sections inside one project. */
export const LEGAL_TABS = [
  ["Contracts", FileText], ["Compliance", ShieldCheck],
  ["IP & Assets", Layers], ["Disputes", Gavel], ["Reports", ChartNoAxesColumn],
] as const;

const BLUE = ["#0b47e8", "#e3edff"] as const;
const GREEN = ["#0a7a1f", "#e6f5e8"] as const;
const AMBER = ["#b45f00", "#fff3e2"] as const;
const VIOLET = ["#4a22d4", "#eeeafd"] as const;
const RED = ["#c00d1e", "#fdecee"] as const;

const PILL = { Compliant: CircleCheck, "Due Soon": Clock, "At Risk": TriangleAlert } as const;
const month = (date: string) => `Ends ${day(date).slice(3)}`;

/** Without a tab it is the list of projects. */
export function Legal({ tab }: { tab?: string }) {
  const { data, error, reload } = useWorkspace();
  const [ends, setEnds] = useState("");
  const [client, setClient] = useState("");
  const [editing, setEditing] = useState<Editing | null>(null);
  if (!data) return <Waiting title="Legal" error={error} />;

  const projects = data.projects.filter((p) => !client || p.client === client);
  const ids = new Set(projects.map((p) => p.id));
  const of = (kind: string) => data.records.filter((r) => r.kind === kind && ids.has(r.projectId!));
  const count = (kind: string, ...statuses: string[]) => of(kind).filter((r) => statuses.includes(statusOf(r))).length;
  const picker = <Picker icon={Building2} label="Client" all="All Clients" options={data.projects.map((p) => p.client)} value={client} onChange={setClient} />;
  const shared = { title: "Legal" as const, data, reload, client, filters: tab ? undefined : picker };
  const stats = (list: Stat[]) => <Stats stats={list} />;

  if (tab === "Contracts")
    return (
      <RecordsBoard {...shared} kind="contract" subtitle="Every agreement behind the delivery projects." searchHint="Search contracts or obligations..." noun="contracts" action="New Contract" tabs={["Draft", "Active", "Expiring", "Expired"]}
        between={stats([
          [FileText, String(of("contract").length), "Contracts", "", ...BLUE],
          [CircleCheck, String(count("contract", "Active")), "Active", "", ...GREEN],
          [Clock, String(count("contract", "Expiring")), "Expiring", "(within 30 days)", ...AMBER],
          [TriangleAlert, String(count("contract", "Expired")), "Expired", "", ...RED],
          [IndianRupee, short(sum(of("contract"), (c) => Number(c.data.value))), "Contract Value", "", ...VIOLET],
        ])} />
    );

  if (tab === "Compliance")
    return (
      <RecordsBoard {...shared} kind="compliance" subtitle="Obligations, who owns them and when they fall due." searchHint="Search obligations or regulations..." noun="obligations" action="New Obligation" tabs={["Overdue", "Due Soon", "Open", "Done"]}
        between={stats([
          [ShieldCheck, String(of("compliance").length), "Obligations", "", ...BLUE],
          [CircleCheck, String(count("compliance", "Done")), "Done", "", ...GREEN],
          [Clock, String(count("compliance", "Due Soon")), "Due Soon", "(within 30 days)", ...AMBER],
          [TriangleAlert, String(count("compliance", "Overdue")), "Overdue", "(action required)", ...RED],
          [FileText, String(new Set(of("compliance").map((c) => c.data.regulation)).size), "Regulations", "", ...VIOLET],
        ])} />
    );

  if (tab === "IP & Assets")
    return (
      <RecordsBoard {...shared} kind="asset" subtitle="Who holds the code, models, marks and content each project produces." searchHint="Search assets..." noun="assets" action="New Asset" tabs={["Pending", "Filed", "Assigned", "Licensed"]}
        between={stats([
          [Layers, String(of("asset").length), "IP Assets", "", ...BLUE],
          [CircleCheck, String(count("asset", "Assigned")), "Assigned", "", ...GREEN],
          [FileText, String(count("asset", "Licensed")), "Licensed", "", ...VIOLET],
          [Clock, String(count("asset", "Pending", "Filed")), "In Progress", "(pending or filed)", ...AMBER],
          [Building2, String(of("asset").filter((a) => a.data.holder === "Wazeer").length), "Held by Wazeer", "", ...BLUE],
        ])} />
    );

  if (tab === "Disputes") {
    const open = of("dispute").filter((d) => d.data.status !== "Resolved");
    return (
      <RecordsBoard {...shared} kind="dispute" subtitle="Disagreements with clients and where each one stands." searchHint="Search disputes..." noun="disputes" action="New Dispute" tabs={["Open", "In Negotiation", "Resolved"]}
        between={stats([
          [Gavel, String(of("dispute").length), "Disputes", "", ...BLUE],
          [TriangleAlert, String(count("dispute", "Open")), "Open", "", ...RED],
          [Clock, String(count("dispute", "In Negotiation")), "In Negotiation", "", ...AMBER],
          [CircleCheck, String(count("dispute", "Resolved")), "Resolved", "", ...GREEN],
          [IndianRupee, short(sum(open, (d) => Number(d.data.amount))), "Amount at Stake", "", ...VIOLET],
        ])} />
    );
  }

  const rows = projects.map((p) => ({ ...p, ...legal(p, data.records) }));

  if (tab === "Reports") {
    const obligations = of("compliance");
    const regulations = [...new Set(obligations.map((o) => String(o.data.regulation)))].map((name) => {
      const own = obligations.filter((o) => o.data.regulation === name);
      const n = (status: string) => own.filter((o) => statusOf(o) === status).length;
      return [name, own.length, n("Done"), n("Due Soon"), n("Overdue")] as const;
    });
    const nameOf = (id: number | null) => data.projects.find((p) => p.id === id)?.name ?? "—";
    const ending = [...of("contract")].sort((a, b) => String(a.data.end).localeCompare(String(b.data.end)));
    return (
      <Frame title="Legal">
        <div className="grid min-h-[560px] flex-1 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="grid min-h-0 grid-rows-[minmax(0,1fr)_auto] gap-3 lg:grid-cols-2">
            <Card title="Compliance by regulation" icon={ShieldCheck} extra={<Export name="compliance" rows={[["Regulation", "Total", "Done", "Due Soon", "Overdue"], ...regulations]} />}>
              <MiniTable size={12} label="Compliance by regulation" head={["Regulation", "Total", "Done", "Due Soon", "Overdue"]} rows={regulations} />
            </Card>
            <Card title="Contracts by end date" icon={CalendarDays} extra={<Export name="contracts" rows={[["Contract", "Project", "Type", "End", "Status"], ...ending.map((c) => [c.data.title, nameOf(c.projectId), c.data.type, c.data.end, statusOf(c)])]} />}>
              <MiniTable size={12} label="Contracts by end date" head={["Project", "Type", "Ends", "Status"]} rows={ending.map((c) => [nameOf(c.projectId), c.data.type, day(String(c.data.end)), statusOf(c)])} />
            </Card>
            <Card title="Unresolved disputes" icon={Gavel} className="lg:col-span-2">
              <MiniTable size={2} label="Unresolved disputes" head={["Matter", "Project", "Amount", "Next Step"]} rows={of("dispute").filter((d) => d.data.status !== "Resolved").map((d) => [d.data.title, nameOf(d.projectId), rupees(Number(d.data.amount)), day(String(d.data.next))])} />
            </Card>
          </div>
          <AiPanel scope="legal" data={data} reload={reload} />
        </div>
      </Frame>
    );
  }

  const share = (n: number) => `(${rows.length ? Math.round((n / rows.length) * 100) : 0}%)`;
  const by = (status: string) => rows.filter((r) => r.status === status).length;
  const months = [...new Set(rows.flatMap((r) => (r.main ? [String(r.main.data.end)] : [])).sort().map(month))];
  return (
    <>
      <Board
        title="Legal"
        href={(r) => `/legal/${r.id}`}
        subtitle="Manage contracts, compliance, IP and regulatory obligations across projects."
        searchHint="Search by project, client or contract..."
        noun="projects"
        rows={rows.filter((r) => !ends || (r.main && month(String(r.main.data.end)) === ends))}
        text={(r) => `${r.name} ${r.client} ${r.code} ${r.main?.data.type} ${r.main?.data.obligations}`}
        tabs={["All", "Compliant", "Due Soon", "At Risk"]}
        tabLabels={{ All: "All Projects" }}
        action="New Legal Record"
        onAction={() => setEditing({ title: "New Legal Record", fields: KINDS.compliance, url: "/api/records", method: "POST", extra: { kind: "compliance" } })}
        between={stats([
          [Folder, String(rows.length), "Total Projects", "", ...BLUE],
          [CircleCheck, String(by("Compliant")), "Compliant", share(by("Compliant")), ...GREEN],
          [Clock, String(by("Due Soon")), "Due Soon", "(within 30 days)", ...AMBER],
          [TriangleAlert, String(by("At Risk")), "At Risk", "(action required)", ...RED],
          [FileText, String(count("contract", "Active", "Expiring")), "Contracts", "(Active)", ...VIOLET],
        ])}
        filters={<><Picker icon={CalendarDays} label="End date" all="All Dates" options={months} value={ends} onChange={setEnds} />{picker}</>}
        columns={[
          { label: "Project", sort: (r) => r.name },
          { label: "Client", sort: (r) => r.client },
          { label: "Contract Type" },
          { label: "Contract Value (₹)", sort: (r) => Number(r.main?.data.value ?? 0) },
          { label: "Start Date", sort: (r) => String(r.main?.data.start ?? "") },
          { label: "End Date", sort: (r) => String(r.main?.data.end ?? "") },
          { label: "Legal Status", sort: (r) => r.status },
          { label: "Key Obligations" },
          { label: "Next Action" },
        ]}
        cells={(r) => (
          <>
            <td className={CELL}><ProjectName href={`/legal/${r.id}`} name={r.name} about={r.code} /></td>
            <td className={CELL}>{r.client}</td>
            <td className={`${CELL} text-center`}>{r.main ? <span className="inline-flex h-7 items-center rounded-full bg-[#dfe9ff] px-3 font-bold text-[#0a2fd0]">{r.main.data.type}</span> : "—"}</td>
            <td className={`${CELL} text-right tabular-nums`}>{r.main ? new Intl.NumberFormat("en-IN").format(Number(r.main.data.value)) : "—"}</td>
            <td className={`${CELL} text-center`}>{day(String(r.main?.data.start ?? ""))}</td>
            <td className={`${CELL} text-center`}>{day(String(r.main?.data.end ?? ""))}</td>
            <td className={`${CELL} text-center`}><StatusPill status={r.status} icon={PILL[r.status as keyof typeof PILL]} /></td>
            <td className={CELL}>{r.main?.data.obligations ?? "—"}</td>
            <td className={`${CELL} ${!r.next ? "" : r.status === "At Risk" ? "bg-[#fdecee] text-[#a30a18]" : "bg-[#fff3e2] text-[#8a4200]"}`}>
              {r.next ? <><span className="block font-bold">{r.next.data.title}</span><span className="block text-[11px]">(by {day(String(r.next.data.due))})</span></> : "—"}
            </td>
          </>
        )}
        rowActions={(r) =>
          r.main && <RowButtons name={`${r.name} contract`} onEdit={() => setEditing({ title: `Edit ${r.name} contract`, fields: KINDS.contract, initial: { ...r.main!.data, projectId: r.id }, url: `/api/records/${r.main!.id}`, method: "PATCH" })} />
        }
      />
      {editing && (
        <RecordDialog editing={editing} data={data} onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            const failed = await send(editing.url, editing.method, values);
            if (!failed) await reload();
            return failed;
          }} />
      )}
    </>
  );
}
