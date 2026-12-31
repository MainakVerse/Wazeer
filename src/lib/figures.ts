/* Every figure on Finance and Legal is worked out here from the same rows, so the tabs agree. */
import type { Entry, Project } from "@/types/workspace";

export const today = () => new Date().toISOString().slice(0, 10);
const inDays = (days: number) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

export const rupees = (n: number) => `₹ ${new Intl.NumberFormat("en-IN").format(Math.round(n))}`;
export const short = (n: number) => (Math.abs(n) >= 1e7 ? `₹ ${(n / 1e7).toFixed(2)} Cr` : `₹ ${(n / 1e5).toFixed(2)} L`);
export const day = (date: string) =>
  date ? new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(date)).replace("Sept", "Sep") : "—";
export const sum = <T,>(list: readonly T[], of: (item: T) => number) => list.reduce((total, item) => total + of(item), 0);

export const costOf = (e: Entry) => (e.kind === "resource" ? Number(e.data.hours) * Number(e.data.rate) : Number(e.data.amount));

/** The status a record shows, which dates can move on from the stored one. */
export function statusOf(e: Entry): string {
  const { kind, data } = e;
  if (kind === "invoice" && data.status === "Sent" && String(data.due) < today()) return "Overdue";
  if (kind === "contract" && data.status === "Signed") return String(data.end) < today() ? "Expired" : String(data.end) <= inDays(30) ? "Expiring" : "Active";
  if (kind === "compliance" && data.status === "Open") return String(data.due) < today() ? "Overdue" : String(data.due) <= inDays(30) ? "Due Soon" : "Open";
  return String(data.status);
}

export function finances(project: Project, records: readonly Entry[]) {
  const own = records.filter((r) => r.projectId === project.id);
  const billed = sum(own.filter((r) => r.kind === "invoice" && r.data.status !== "Draft"), (r) => Number(r.data.amount));
  const cost = sum(own.filter((r) => r.kind === "expense" || (r.kind === "resource" && r.data.status === "Logged")), costOf);
  const margin = billed - cost;
  return { billed, cost, margin, percent: project.value ? (margin / project.value) * 100 : 0 };
}

export function legal(project: Project, records: readonly Entry[]) {
  const own = records.filter((r) => r.projectId === project.id);
  const contracts = own.filter((r) => r.kind === "contract");
  const main = contracts.find((r) => !["NDA", "DPA"].includes(String(r.data.type))) ?? contracts[0];
  const open = own.filter((r) => r.kind === "compliance" && r.data.status === "Open").sort((a, b) => String(a.data.due).localeCompare(String(b.data.due)));
  const states = open.map(statusOf);
  const status = states.includes("Overdue") ? "At Risk" : states.includes("Due Soon") ? "Due Soon" : "Compliant";
  return { main, status, next: status === "Compliant" ? undefined : open[0] };
}

/** Billing and cost expected from each unfinished project up to the end of its contract. */
export function forecast(projects: readonly Project[], records: readonly Entry[]) {
  const now = new Date();
  const months = new Map<string, { billing: number; cost: number }>();
  const rows = projects.filter((p) => p.status !== "Completed").map((p) => {
    const { billed, cost } = finances(p, records);
    const { main } = legal(p, records);
    const end = new Date(String(main?.data.end ?? inDays(90)));
    const start = new Date(String(main?.data.start ?? today()));
    const left = Math.max(1, (end.getUTCFullYear() - now.getUTCFullYear()) * 12 + end.getUTCMonth() - now.getUTCMonth());
    const gone = Math.max(1, (now.getUTCFullYear() - start.getUTCFullYear()) * 12 + now.getUTCMonth() - start.getUTCMonth() + 1);
    const remaining = Math.max(0, p.value - billed);
    const run = cost / gone;
    for (let i = 1; i <= left; i++) {
      const key = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + i, 1)).toISOString().slice(0, 7);
      const month = months.get(key) ?? { billing: 0, cost: 0 };
      months.set(key, { billing: month.billing + remaining / left, cost: month.cost + run });
    }
    const finalCost = cost + run * left;
    return { project: p, remaining, left, run, finalCost, finalMargin: p.value - finalCost };
  });
  const series = [...months].sort(([a], [b]) => a.localeCompare(b)).map(([key, v]) => ({
    month: new Intl.DateTimeFormat("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" }).format(new Date(`${key}-01`)),
    Billing: Math.round(v.billing),
    Cost: Math.round(v.cost),
  }));
  return { rows, series };
}
