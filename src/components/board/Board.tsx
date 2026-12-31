"use client";

import { ArrowDownUp, ArrowRight, CalendarDays, CircleCheck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext, useState, type ReactNode } from "react";
import { Chip, Frame, FrameTop, Intro, Pager, PANEL } from "@/components/analysis/Frame";
import { initials } from "@/components/layout/Sidebar";

const PAGE_SIZE = 10;
export const CELL = "border-l border-[#e4e9f8] px-2 py-0 first:border-l-0";

export type Status = "In Progress" | "On Hold" | "Done" | "Completed" | "New" | "In Review" | "Approved" | "Active" | "Prospect" | "At Risk" | "Compliant" | "Due Soon";

/** A name and a line under it, both cut off with an ellipsis. */
export function TwoLine({ name, about }: { name: string; about: string }) {
  return (
    <span className="block min-w-0 max-w-[300px]">
      <span title={name} className="block truncate text-[14px] font-bold">{name}</span>
      <span title={about} className="block truncate text-[11px] font-medium">{about}</span>
    </span>
  );
}

/** A client's logo, name and a line under it. */
export function Client({ logo, name, about }: { logo: string | null; name: string; about: string }) {
  return (
    <span className="flex items-center gap-2.5">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- inline SVG, nothing to optimise
        <img src={`data:image/svg+xml,${encodeURIComponent(logo)}`} alt="" width={40} height={40} className="shrink-0" />
      ) : (
        <span className="h-10 w-10 shrink-0 rounded-[10px] bg-[#e3ebff]" />
      )}
      <TwoLine name={name} about={about} />
    </span>
  );
}

/** The icon tile, name and description that open a row. */
export function Named({ icon: Icon, colour, tint, name, about }: { icon: LucideIcon; colour: string; tint: string; name: string; about: string }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]" style={{ color: colour, background: tint }}>
        <Icon size={26} aria-hidden />
      </span>
      <TwoLine name={name} about={about} />
    </span>
  );
}

export function Owner({ name = "Mainak C." }: { name?: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d9d3fb] font-bold text-[#2b12c9]">{initials(name)}</span>
      {name}
    </span>
  );
}

/** A project's name, linking to its own page in a section. */
export function ProjectName({ href, name, about }: { href: string; name: string; about: string }) {
  return (
    <Link href={href} prefetch onClick={(e) => e.stopPropagation()} className="block hover:text-[#0a3df5] hover:underline">
      <TwoLine name={name} about={about} />
    </Link>
  );
}

export function DateCell({ children }: { children: string }) {
  return <span className="flex items-center gap-2"><CalendarDays size={18} aria-hidden />{children}</span>;
}

const STATUS: Record<string, string> = {
  "In Progress": "bg-[#dfe9ff] text-[#0a2fd0]",
  New: "bg-[#dfe9ff] text-[#0a2fd0]",
  Prospect: "bg-[#dfe9ff] text-[#0a2fd0]",
  "On Hold": "bg-[#ffefdc] text-[#9a4a00]",
  "In Review": "bg-[#ffefdc] text-[#9a4a00]",
  Done: "bg-[#e2f5e3] text-[#0b6b14]",
  Completed: "bg-[#e2f5e3] text-[#0b6b14]",
  Approved: "bg-[#e2f5e3] text-[#0b6b14]",
  Active: "bg-[#e2f5e3] text-[#0b6b14]",
  Compliant: "bg-[#e2f5e3] text-[#0b6b14]",
  "Due Soon": "bg-[#ffefdc] text-[#9a4a00]",
  "At Risk": "bg-[#fde4e6] text-[#c00d1e]",
  Mitigating: "bg-[#dfe9ff] text-[#0a2fd0]",
  Closed: "bg-[#e2f5e3] text-[#0b6b14]",
  ...Object.fromEntries(["Healthy", "Success", "Paid", "Assigned", "Licensed", "Signed", "Resolved", "Logged", "Added"].map((s) => [s, "bg-[#e2f5e3] text-[#0b6b14]"])),
  ...Object.fromEntries(["Sent", "Filed", "Planned", "Invited", "Updated", "Saved", "Generated"].map((s) => [s, "bg-[#dfe9ff] text-[#0a2fd0]"])),
  ...Object.fromEntries(["Pending", "Expiring", "Open", "In Negotiation"].map((s) => [s, "bg-[#ffefdc] text-[#9a4a00]"])),
  ...Object.fromEntries(["Degraded", "Failed", "Overdue", "Expired", "Suspended", "Deleted"].map((s) => [s, "bg-[#fde4e6] text-[#c00d1e]"])),
};

export function StatusPill({ status, icon: Icon }: { status: string; icon?: LucideIcon }) {
  return (
    <span className={`inline-flex h-8 items-center gap-2 rounded-full px-2.5 font-bold ${STATUS[status] ?? "bg-[#e8ecf6] text-[#3a477f]"}`}>
      {!Icon ? null : Icon === CircleCheck ? <Icon size={20} strokeWidth={2.4} className="fill-current [&>path]:stroke-white [&>circle]:stroke-current" aria-hidden /> : <Icon size={19} strokeWidth={2.4} aria-hidden />}
      {status}
    </span>
  );
}

/** [icon, value, label, note, icon and note colour, card colour] */
export type Stat = readonly [LucideIcon, string, string, string, string, string];

export function Stats({ stats }: { stats: readonly Stat[] }) {
  return (
    <div className="grid shrink-0 grid-cols-2 gap-3 lg:grid-cols-5">
      {stats.map(([Icon, value, label, note, ink, bg]) => (
        <div key={label} className="flex h-[82px] items-center gap-4 rounded-2xl px-4" style={{ background: bg, boxShadow: `inset 0 0 0 1px ${ink}1f` }}>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ color: ink, background: `${ink}17` }}><Icon size={28} aria-hidden /></span>
          <p className="min-w-0 leading-tight">
            <span className="block truncate text-[22px] font-bold">{value}</span>
            <span className="block truncate text-[13px] font-medium">{label}</span>
            {note && <span className="block truncate text-[13px] font-bold" style={{ color: ink }}>{note}</span>}
          </p>
        </div>
      ))}
    </div>
  );
}

/** A drop-down beside the filter chips. */
export function Picker({ icon: Icon, label, all, options, value, onChange }: {
  icon: LucideIcon; label: string; all: string; options: readonly string[]; value: string; onChange: (value: string) => void;
}) {
  return (
    <label className="flex h-12 items-center gap-2.5 rounded-xl border border-[#e0e6f8] bg-white px-4 shadow-[0_3px_10px_rgba(40,70,170,.1)]">
      <Icon size={21} aria-hidden />
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="w-32 cursor-pointer bg-transparent text-[15px] font-bold outline-none">
        {all && <option value="">{all}</option>}
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}

export type Column<Row> = { label: string; sort?: (row: Row) => string | number };

export type BoardProps<Row> = {
  title: "Code Analysis" | "Security Analysis" | "Performance Analysis" | "DevOps" | "Discovery" | "Project Management" | "Intake" | "Client Research" | "Finance" | "Legal" | "Settings";
  subtitle: string;
  searchHint: string;
  /** Plural, as in "Showing 1–10 of 10 projects". */
  noun: string;
  /** Absent while they load. */
  rows?: readonly Row[];
  /** Makes each row a link. */
  href?: (row: Row) => string;
  /** Makes a row clickable without being a link. */
  onRow?: (row: Row) => void;
  /** Text the search box looks through. */
  text: (row: Row) => string;
  tabs: readonly string[];
  /** Chip text where it differs from the status. */
  tabLabels?: Record<string, string>;
  /** Section tabs and figures above the filters. */
  between?: ReactNode;
  /** Drop-downs beside the main button. */
  filters?: ReactNode;
  /** Label of the main button; empty hides it. */
  action: string;
  onAction?: () => void;
  /** Fills the last column; without it a linked row gets an open button. */
  rowActions?: (row: Row) => ReactNode;
  /** The columns between the row number and the row actions. */
  columns: readonly Column<Row>[];
  /** The `td`s of one row, one per column. */
  cells: (row: Row) => ReactNode;
};

/** A list page: the same frame, toolbar, table and pager as Code Analysis. */
export function Board<Row extends { id: number; status: string }>(p: BoardProps<Row>) {
  const router = useRouter();
  // Less room is left for the table under a section header.
  const top = useContext(FrameTop);
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<{ column: number; by: 1 | -1 } | null>(null);
  const [requested, setPage] = useState(1);

  const records = p.rows ?? [];
  const found = records.filter((r) => (tab === "All" || r.status === tab) && p.text(r).toLowerCase().includes(search.trim().toLowerCase()));
  const sort = order && p.columns[order.column].sort;
  if (order && sort) {
    found.sort((a, b) => {
      const [m, n] = [sort(a), sort(b)];
      return order.by * (m < n ? -1 : m > n ? 1 : 0);
    });
  }
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(requested, pages);
  const first = (page - 1) * PAGE_SIZE;
  const shown = found.slice(first, first + PAGE_SIZE);
  const summary = `Showing ${shown.length ? first + 1 : 0}–${first + shown.length} of ${found.length} ${p.noun}`;
  const HEAD = "h-12 border-l border-white/20 px-2 py-0 font-bold first:border-l-0 first:text-center";

  return (
    <Frame title={p.title}>
      <Intro text={p.subtitle} placeholder={p.searchHint} query={search} onQuery={(q) => { setSearch(q); setPage(1); }} action={p.action} onAction={p.onAction} between={p.between}>
        <div className="mr-auto flex flex-wrap gap-3">
          {p.tabs.map((name) => (
            <Chip key={name} on={tab === name} onClick={() => { setTab(name); setPage(1); }}>
              {p.tabLabels?.[name] ?? name} ({!p.rows ? "–" : name === "All" ? records.length : records.filter((r) => r.status === name).length})
            </Chip>
          ))}
        </div>
        {p.filters}
      </Intro>

      <div className={`${PANEL} ${top ? "min-h-[280px]" : p.between ? "min-h-[400px]" : "min-h-[460px]"} flex-1 overflow-auto`}>
        {/* Rows stretch to fill the height only on a full page, so a short list stays compact. */}
        <table aria-label={p.title} className={`${shown.length === PAGE_SIZE ? "h-full" : ""} w-full whitespace-nowrap text-left text-[13px] font-medium leading-tight`}>
          <thead className="sticky top-0 bg-[#04277c] text-white">
            <tr>
              <th scope="col" className={HEAD}>#</th>
              {p.columns.map((column, i) => (
                <th key={column.label} scope="col" aria-sort={order?.column === i ? (order.by === 1 ? "ascending" : "descending") : undefined} className={HEAD}>
                  {column.sort ? (
                    <button type="button" onClick={() => setOrder({ column: i, by: order?.column === i && order.by === 1 ? -1 : 1 })} className="flex cursor-pointer items-center gap-1.5 font-bold">
                      {column.label}<ArrowDownUp size={15} strokeWidth={2.4} aria-hidden />
                    </button>
                  ) : column.label}
                </th>
              ))}
              <th scope="col" className={`${HEAD} sticky right-0 bg-[#04277c]`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={row.id} onClick={p.href ? () => router.push(p.href!(row)) : p.onRow && (() => p.onRow!(row))} className={`border-t border-[#e4e9f8] hover:bg-[#f8faff] ${p.href || p.onRow ? "cursor-pointer" : ""}`}>
                <td className={`${CELL} text-center font-bold`}>
                  {p.href ? <Link href={p.href(row)} prefetch onClick={(e) => e.stopPropagation()} aria-label={`Open row ${first + i + 1}`}>{first + i + 1}</Link> : first + i + 1}
                </td>
                {p.cells(row)}
                <td onClick={(e) => e.stopPropagation()} className={`${CELL} sticky right-0 bg-white text-center`}>
                  {p.rowActions ? p.rowActions(row) : p.href ? <Link href={p.href(row)} onClick={(e) => e.stopPropagation()} aria-label="Open" title="Open" className="inline-flex rounded-lg p-1 hover:bg-[#eef3fe]"><ArrowRight size={20} aria-hidden /></Link> : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p role="status" className="p-6 text-center text-[13px] font-medium">{!p.rows ? `Loading ${p.noun}…` : records.length ? `No ${p.noun} match.` : `No ${p.noun} yet.`}</p>}
      </div>

      <Pager summary={summary} page={page} pages={pages} onPage={setPage} />
    </Frame>
  );
}
