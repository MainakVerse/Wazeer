/* The reports each section can produce, all worked out from the workspace rows. */
import { costOf, day, finances, legal, rupees, statusOf, sum } from "@/lib/figures";
import { contents, totals, type Budget } from "@/lib/sheets";
import type { Entry, Workspace } from "@/types/workspace";

export type Table = { head: string[]; rows: (string | number)[][]; summary: [string, string][] };
export type ReportType = { name: string; about: string; build: (data: Workspace, from: string, to: string) => Table };

const nameOf = (data: Workspace, id: number | null) => data.projects.find((p) => p.id === id)?.name ?? "—";

/** Rows of one kind, within the dates when the kind has one. */
const pick = (data: Workspace, kind: string, date: string | null, from: string, to: string) =>
  data.records.filter((r) => r.kind === kind && data.projects.some((p) => p.id === r.projectId) && (!date || ((!from || String(r.data[date]) >= from) && (!to || String(r.data[date]) <= to))));

/** A report that lists records: [heading, field] pairs, where a field may be worked out. */
function register(name: string, about: string, kind: string, date: string | null, columns: [string, string | ((e: Entry) => string | number)][], summary?: (list: Entry[]) => [string, string][]): ReportType {
  return {
    name, about,
    build: (data, from, to) => {
      const list = pick(data, kind, date, from, to);
      return {
        head: ["Project", ...columns.map((c) => c[0])],
        rows: list.map((e) => [nameOf(data, e.projectId), ...columns.map(([, f]) => (typeof f === "function" ? f(e) : f === date || ["due", "end", "start", "next", "raised", "issued", "date"].includes(f) ? day(String(e.data[f] ?? "")) : (e.data[f] ?? "")))]),
        summary: [["Entries", String(list.length)], ...(summary?.(list) ?? [])],
      };
    },
  };
}

const money = (label: string, list: Entry[]): [string, string] => [label, rupees(sum(list, costOf))];
const counts = (field: string, values: string[]) => (list: Entry[]): [string, string][] => values.map((v) => [v, String(list.filter((e) => (field === "status" ? statusOf(e) : e.data[field]) === v).length)]);

export const REPORTS: Record<string, ReportType[]> = {
  Finance: [
    {
      name: "Profitability", about: "Value, billing, cost and margin of each project.",
      build: (data) => {
        const list = data.projects.map((p) => ({ ...p, ...finances(p, data.records) }));
        return {
          head: ["Project", "Client", "Value", "Billed", "Cost", "Margin", "Margin %"],
          rows: list.map((p) => [p.name, p.client, p.value, p.billed, p.cost, p.margin, p.percent.toFixed(1)]),
          summary: [["Billed", rupees(sum(list, (p) => p.billed))], ["Cost", rupees(sum(list, (p) => p.cost))], ["Margin", rupees(sum(list, (p) => p.margin))]],
        };
      },
    },
    register("Invoice register", "Every invoice with its status.", "invoice", "issued", [["Number", "number"], ["Issued", "issued"], ["Due", "due"], ["Amount", (e) => Number(e.data.amount)], ["Status", statusOf]], (l) => [money("Total", l), money("Outstanding", l.filter((e) => ["Sent", "Overdue"].includes(statusOf(e))))]),
    register("Receivables", "What is still to be collected.", "invoice", "due", [["Number", "number"], ["Due", "due"], ["Amount", (e) => (["Sent", "Overdue"].includes(statusOf(e)) ? Number(e.data.amount) : 0)], ["Status", statusOf]], (l) => [money("Outstanding", l.filter((e) => ["Sent", "Overdue"].includes(statusOf(e)))), money("Overdue", l.filter((e) => statusOf(e) === "Overdue"))]),
    register("Expense statement", "Non-people costs.", "expense", "date", [["Expense", "title"], ["Category", "category"], ["Vendor", "vendor"], ["Date", "date"], ["Amount", (e) => Number(e.data.amount)], ["Status", "status"]], (l) => [money("Total", l)]),
    register("Resource cost", "People time and what it cost.", "resource", "month", [["Person", "person"], ["Role", "role"], ["Month", (e) => String(e.data.month).slice(0, 7)], ["Hours", (e) => Number(e.data.hours)], ["Rate", (e) => Number(e.data.rate)], ["Cost", costOf], ["Status", "status"]], (l) => [money("Total", l)]),
    register("Budget summary", "Saved budgets and their price.", "budget", null, [["Budget", "title"], ["Cost", (e) => Math.round(totals(contents<Budget>(e)).cost)], ["Price", (e) => Math.round(totals(contents<Budget>(e)).price)], ["With GST", (e) => Math.round(totals(contents<Budget>(e)).total)]]),
  ],
  Legal: [
    { name: "Legal status", about: "Standing and next action of each project.", build: (data) => ({
      head: ["Project", "Client", "Status", "Next action", "By"],
      rows: data.projects.map((p) => { const l = legal(p, data.records); return [p.name, p.client, l.status, String(l.next?.data.title ?? "—"), day(String(l.next?.data.due ?? ""))]; }),
      summary: [["Projects", String(data.projects.length)]],
    }) },
    register("Contract register", "Every agreement and when it ends.", "contract", "end", [["Contract", "title"], ["Type", "type"], ["Value", (e) => Number(e.data.value)], ["Start", "start"], ["End", "end"], ["Status", statusOf]], counts("status", ["Active", "Expiring", "Expired"])),
    register("Compliance status", "Obligations, owners and due dates.", "compliance", "due", [["Obligation", "title"], ["Regulation", "regulation"], ["Owner", "owner"], ["Due", "due"], ["Status", statusOf]], counts("status", ["Done", "Due Soon", "Overdue"])),
    register("IP register", "Who holds what was produced.", "asset", null, [["Asset", "title"], ["Type", "type"], ["Held by", "holder"], ["Status", "status"]]),
    register("Dispute log", "Disagreements and next steps.", "dispute", "raised", [["Matter", "title"], ["Type", "type"], ["Amount", (e) => Number(e.data.amount)], ["Raised", "raised"], ["Next step", "next"], ["Status", "status"]]),
  ],
  "Code Analysis": [
    register("Code quality", "Scan results and quality scores.", "codeScan", "date", [["Repository", "title"], ["Branch", "branch"], ["Scan", "scan"], ["Critical", "critical"], ["Medium", "medium"], ["Low", "low"], ["Score", "score"], ["Date", "date"], ["Status", "status"]], (l) => [["Critical issues", String(sum(l, (e) => Number(e.data.critical)))], ["Average score", l.length ? `${Math.round(sum(l, (e) => Number(e.data.score)) / l.length)}%` : "—"]]),
  ],
  "Security Analysis": [
    register("Security findings", "Risks by severity and due date.", "finding", "due", [["Issue", "title"], ["Severity", "severity"], ["Source", "type"], ["Component", "file"], ["CVE", "cve"], ["Due", "due"], ["Status", "status"]], counts("severity", ["Critical", "High", "Medium", "Low"])),
  ],
  "Performance Analysis": [
    register("Performance", "Response, throughput, errors and availability.", "component", "date", [["Component", "title"], ["Type", "type"], ["Avg ms", "response"], ["P95 ms", "p95"], ["Req/s", "throughput"], ["Error %", "errors"], ["Availability %", "availability"], ["Health", "status"]], counts("status", ["Healthy", "At Risk", "Degraded"])),
  ],
  DevOps: [
    register("Deployments", "Releases by environment and outcome.", "deployment", "date", [["Service", "title"], ["Version", "version"], ["Environment", "environment"], ["Date", "date"], ["Minutes", "minutes"], ["Status", "status"]], counts("status", ["Success", "Failed", "In Progress"])),
  ],
};
