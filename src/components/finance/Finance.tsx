"use client";

import {
  Building2, CalendarDays, ChartColumn, ChartSpline, CircleAlert, ClipboardList, Cloud, Coins, FilePen, FileText,
  IndianRupee, Newspaper, Plane, Target, Timer, TrendingUp, UsersRound, Wallet,
} from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Frame } from "@/components/analysis/Frame";
import { Board, CELL, Picker, Stats, ProjectName, StatusPill, type Stat } from "@/components/board/Board";
import { RecordDialog, type Editing } from "@/components/workspace/RecordDialog";
import { AiPanel, Card, Export, MiniTable } from "@/components/workspace/Panels";
import { RecordsBoard, RowButtons } from "@/components/workspace/RecordsBoard";
import { send, useWorkspace } from "@/components/workspace/useWorkspace";
import { Waiting } from "@/components/workspace/Waiting";
import { costOf, finances, forecast, rupees, short, statusOf, sum } from "@/lib/figures";
import { EDIT_PROJECT, KINDS } from "@/lib/records";
import type { Entry } from "@/types/workspace";

/** The sections inside one project. */
export const FINANCE_TABS = [
  ["Invoices", FileText], ["Expenses", ClipboardList],
  ["Resource Cost", UsersRound], ["Forecast", ChartSpline], ["Reports", Newspaper],
] as const;

const BLUE = ["#0b47e8", "#e3edff"] as const;
const GREEN = ["#0a7a1f", "#e6f5e8"] as const;
const AMBER = ["#b45f00", "#fff3e2"] as const;
const VIOLET = ["#4a22d4", "#eeeafd"] as const;
const RED = ["#c00d1e", "#fdecee"] as const;

const HEALTH = {
  "In Progress": ["On Track", "bg-[#e6f6e8] text-[#0b6b14]", "bg-[#12801c]"],
  "At Risk": ["Attention", "bg-[#ffefdc] text-[#9a4a00]", "bg-[#e8780a]"],
  Completed: ["Delivered", "bg-[#e6f6e8] text-[#0b6b14]", "bg-[#12801c]"],
} as const;

const NUMBER = `${CELL} text-right tabular-nums`;
const total = (list: Entry[]) => sum(list, costOf);
const share = (part: number, whole: number) => `(${whole ? ((part / whole) * 100).toFixed(1) : "0.0"}%)`;

/** Without a tab it is the list of projects. */
export function Finance({ tab }: { tab?: string }) {
  const { data, error, reload } = useWorkspace();
  const [year, setYear] = useState("TY 2026-27");
  const [client, setClient] = useState("");
  const [editing, setEditing] = useState<Editing | null>(null);
  if (!data) return <Waiting title="Finance" error={error} />;

  const projects = data.projects.filter((p) => !client || p.client === client);
  const ids = new Set(projects.map((p) => p.id));
  const of = (kind: string) => data.records.filter((r) => r.kind === kind && ids.has(r.projectId!));
  const rows = projects.map((p) => ({ ...p, ...finances(p, data.records) }));
  const value = sum(rows, (r) => r.value);
  const billed = sum(rows, (r) => r.billed);
  const cost = sum(rows, (r) => r.cost);
  const picker = <Picker icon={Building2} label="Client" all="All Clients" options={data.projects.map((p) => p.client)} value={client} onChange={setClient} />;
  const shared = { title: "Finance" as const, data, reload, client, filters: tab ? undefined : picker };
  const stats = (list: Stat[]) => <Stats stats={list} />;

  if (tab === "Invoices") {
    const invoices = of("invoice");
    const where = (status: string) => invoices.filter((i) => statusOf(i) === status);
    return (
      <RecordsBoard {...shared} kind="invoice" subtitle="Raise invoices and follow what is still to be collected." searchHint="Search invoices..." noun="invoices" action="New Invoice" tabs={["Draft", "Sent", "Overdue", "Paid"]}
        between={stats([
          [FileText, short(total(invoices.filter((i) => i.data.status !== "Draft"))), "Invoiced", `${invoices.length} invoices`, ...BLUE],
          [Coins, short(total(where("Paid"))), "Collected", "", ...GREEN],
          [Timer, short(total(where("Sent"))), "Awaiting Payment", "", ...AMBER],
          [CircleAlert, short(total(where("Overdue"))), "Overdue", `${where("Overdue").length} to chase`, ...RED],
          [FilePen, short(total(where("Draft"))), "In Draft", "", ...VIOLET],
        ])} />
    );
  }

  if (tab === "Expenses") {
    const expenses = of("expense");
    const category = (name: string) => total(expenses.filter((e) => e.data.category === name));
    return (
      <RecordsBoard {...shared} kind="expense" subtitle="Non-people costs booked against each project." searchHint="Search expenses or vendors..." noun="expenses" action="New Expense" tabs={["Pending", "Approved", "Paid"]}
        between={stats([
          [Wallet, short(total(expenses)), "Total Expenses", "", ...BLUE],
          [Cloud, short(category("Cloud")), "Cloud & Models", "", ...VIOLET],
          [ClipboardList, short(category("Software")), "Software", "", ...GREEN],
          [Plane, short(category("Travel")), "Travel", "", ...AMBER],
          [CircleAlert, short(total(expenses.filter((e) => e.data.status === "Pending"))), "Waiting Approval", "", ...RED],
        ])} />
    );
  }

  if (tab === "Resource Cost") {
    const work = of("resource");
    const logged = work.filter((r) => r.data.status === "Logged");
    const hours = sum(logged, (r) => Number(r.data.hours));
    return (
      <RecordsBoard {...shared} kind="resource" subtitle="People time and its cost on each project." searchHint="Search people, roles or projects..." noun="entries" action="Log Time" tabs={["Logged", "Planned"]}
        between={stats([
          [UsersRound, short(total(logged)), "Logged Cost", "", ...BLUE],
          [Timer, new Intl.NumberFormat("en-IN").format(hours), "Logged Hours", "", ...GREEN],
          [IndianRupee, rupees(hours ? total(logged) / hours : 0), "Average Hourly Cost", "", ...AMBER],
          [UsersRound, String(new Set(work.map((r) => r.data.person)).size), "People Staffed", "", ...VIOLET],
          [CalendarDays, short(total(work.filter((r) => r.data.status === "Planned"))), "Planned Cost", "", ...BLUE],
        ])} />
    );
  }

  if (tab === "Forecast") {
    const { rows: ahead, series } = forecast(projects, data.records);
    const losing = ahead.filter((r) => r.finalMargin < 0).length;
    return (
      <Frame title="Finance">
        <Stats stats={[
          [Target, short(sum(ahead, (r) => r.remaining)), "Still to Bill", `${ahead.length} open projects`, ...BLUE],
          [Wallet, short(sum(ahead, (r) => r.run)), "Monthly Cost Run Rate", "", ...AMBER],
          [TrendingUp, short(sum(ahead, (r) => r.finalCost)), "Cost at Completion", "", ...VIOLET],
          [ChartColumn, short(sum(ahead, (r) => r.finalMargin)), "Margin at Completion", share(sum(ahead, (r) => r.finalMargin), sum(ahead, (r) => r.project.value)), ...GREEN],
          [CircleAlert, String(losing), "Heading for a Loss", "", ...RED],
        ]} />
        <div className="grid min-h-[480px] flex-1 gap-3 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="flex min-h-0 flex-col gap-3">
            <Card title="Expected billing and cost by month" icon={ChartColumn} className="h-[230px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series}>
                  <CartesianGrid vertical={false} stroke="#e4e9f8" />
                  <XAxis dataKey="month" tickLine={false} fontSize={12} />
                  <YAxis tickFormatter={short} width={72} tickLine={false} axisLine={false} fontSize={12} />
                  <Tooltip formatter={(v) => rupees(Number(v))} />
                  <Legend />
                  <Bar dataKey="Billing" fill="#0a3df5" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Cost" fill="#e8890c" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card title="Projects at completion" icon={Target} className="flex-1">
              <MiniTable size={8} label="Projects at completion" head={["Project", "To Bill", "Months Left", "Final Cost", "Final Margin"]}
                rows={ahead.map((r) => [r.project.name, short(r.remaining), r.left, short(r.finalCost), <span key="m" className={r.finalMargin < 0 ? "font-bold text-[#c00d1e]" : ""}>{short(r.finalMargin)}</span>])} />
            </Card>
          </div>
          <AiPanel scope="forecast" data={data} reload={reload} />
        </div>
      </Frame>
    );
  }

  if (tab === "Reports") {
    const invoices = of("invoice");
    const costs = [...of("expense"), ...of("resource").filter((r) => r.data.status === "Logged")];
    const categories = [...new Set(costs.map((c) => String(c.data.category ?? "People")))]
      .map((name) => [name, total(costs.filter((c) => String(c.data.category ?? "People") === name))] as const)
      .sort((a, b) => b[1] - a[1]);
    const receivables = rows.map((p) => {
      const open = invoices.filter((i) => i.projectId === p.id && ["Sent", "Overdue"].includes(statusOf(i)));
      return { client: p.client, due: total(open), late: total(open.filter((i) => statusOf(i) === "Overdue")) };
    }).filter((r) => r.due).sort((a, b) => b.due - a.due);
    return (
      <Frame title="Finance">
        <div className="grid min-h-[560px] flex-1 gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div className="flex min-h-0 flex-col gap-3">
            <Card title="Project profitability" icon={ChartColumn} className="shrink-0"
              extra={<Export name="project-profitability" rows={[["Code", "Project", "Client", "Value", "Billed", "Cost", "Margin", "Margin %"], ...rows.map((r) => [r.code, r.name, r.client, r.value, r.billed, r.cost, r.margin, r.percent.toFixed(1)])]} />}>
              <MiniTable size={10} label="Project profitability" head={["Project", "Value", "Billed", "Cost", "Margin", "Margin %"]} rows={rows.map((r) => [r.name, short(r.value), short(r.billed), short(r.cost), short(r.margin), `${r.percent.toFixed(1)}%`])} />
            </Card>
            <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
              <Card title="Receivables" icon={Coins} extra={<Export name="receivables" rows={[["Client", "Outstanding", "Overdue"], ...receivables.map((r) => [r.client, r.due, r.late])]} />}>
                <MiniTable size={5} label="Receivables" head={["Client", "Outstanding", "Overdue"]} rows={receivables.map((r) => [r.client, short(r.due), r.late ? short(r.late) : "—"])} />
              </Card>
              <Card title="Cost by category" icon={Wallet} extra={<Export name="cost-by-category" rows={[["Category", "Cost"], ...categories]} />}>
                <MiniTable size={5} label="Cost by category" head={["Category", "Cost", "Share"]} rows={categories.map(([name, amount]) => [name, short(amount), share(amount, cost).slice(1, -1)])} />
              </Card>
            </div>
          </div>
          <AiPanel scope="finance" data={data} reload={reload} />
        </div>
      </Frame>
    );
  }

  return (
    <>
      <Board
        title="Finance"
        href={(r) => `/finance/${r.id}`}
        subtitle="Track project budgets, costs, billing and profitability."
        searchHint="Search by project, client or project code..."
        noun="projects"
        rows={rows}
        text={(r) => `${r.name} ${r.client} ${r.code}`}
        tabs={["All", "In Progress", "At Risk", "Completed"]}
        tabLabels={{ All: "All Projects", "In Progress": "Active" }}
        action="New Expense"
        onAction={() => setEditing({ title: "New Expense", fields: KINDS.expense, url: "/api/records", method: "POST", extra: { kind: "expense" } })}
        between={stats([
          [IndianRupee, short(value), "Total Project Value", "", ...BLUE],
          [Coins, short(billed), "Billed Amount", share(billed, value), ...GREEN],
          [Wallet, short(cost), "Cost Incurred", share(cost, value), ...AMBER],
          [ChartColumn, short(billed - cost), "Gross Margin", share(billed - cost, value), ...VIOLET],
          [Target, short(value - billed), "Pending to Bill", "", ...BLUE],
        ])}
        filters={<><Picker icon={CalendarDays} label="Tax year" all="" options={["TY 2026-27"]} value={year} onChange={setYear} />{picker}</>}
        columns={[
          { label: "Project", sort: (r) => r.name },
          { label: "Client", sort: (r) => r.client },
          { label: "Project Value", sort: (r) => r.value },
          { label: "Billed", sort: (r) => r.billed },
          { label: "Cost Incurred", sort: (r) => r.cost },
          { label: "Margin", sort: (r) => r.margin },
          { label: "Margin %", sort: (r) => r.percent },
          { label: "Status", sort: (r) => r.status },
          { label: "Health", sort: (r) => HEALTH[r.status][0] },
        ]}
        cells={(r) => {
          const [health, colours, dot] = HEALTH[r.status];
          return (
            <>
              <td className={CELL}><ProjectName href={`/finance/${r.id}`} name={r.name} about={r.code} /></td>
              <td className={CELL}>{r.client}</td>
              {[r.value, r.billed, r.cost, r.margin].map((amount, i) => <td key={i} className={NUMBER}>{rupees(amount)}</td>)}
              <td className={`${CELL} text-center tabular-nums`}>{r.percent.toFixed(1)}%</td>
              <td className={`${CELL} text-center`}><StatusPill status={r.status} /></td>
              <td className={CELL}>
                <span className={`inline-flex h-8 items-center gap-2 rounded-xl px-2.5 font-bold ${colours}`}><span className={`h-2.5 w-2.5 rounded-full ${dot}`} />{health}</span>
              </td>
            </>
          );
        }}
        rowActions={(r) => <RowButtons name={r.name} onEdit={() => setEditing({ title: `Edit ${r.name}`, fields: EDIT_PROJECT, initial: { name: r.name, value: r.value, status: r.status }, url: `/api/projects/${r.id}`, method: "PATCH" })} />}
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
