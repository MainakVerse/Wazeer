"use client";

import { Activity, Briefcase, Building2, CalendarDays, CircleCheck, CirclePause, ChevronLeft, ChevronRight, Factory, IndianRupee, MapPin, Sparkles, Plus, UserRound } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Header, HEADER_HEIGHT } from "@/components/layout/Header";
import { DASHBOARD_SIDEBAR, Sidebar, studioScale } from "@/components/layout/Sidebar";
import { useStudio } from "@/components/layout/Studio";
import type { Client } from "@/types/client";

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const snapshot = () => `${document.documentElement.clientWidth}x${window.innerHeight}`;

const COLUMNS = [
  ["Client", Building2],
  ["Industry", Factory],
  ["City", MapPin],
  ["Contact", UserRound],
  ["Status", Activity],
  ["Annual value", IndianRupee],
  ["Last contacted", CalendarDays],
] as const;

const STATUS: Record<Client["status"], string> = {
  Active: "bg-[#e3f7ec] text-[#0f6b3c]",
  Prospect: "bg-[#e6eefe] text-[#0b47c2]",
  "On Hold": "bg-[#fdf0dc] text-[#8a5300]",
};

const STATUS_BOXES = [
  ["Active", CircleCheck],
  ["Prospect", Sparkles],
  ["On Hold", CirclePause],
] as const;

/** Wave colour of each KPI box, in the order of the boxes. */
const WAVES = ["#052487", "#16a34a", "#0b5cf5", "#e8890c"];

const PAGE_SIZES = [10, 25, 50];
const PAGE_BUTTON = "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg border border-[#d5def5] px-2 font-semibold hover:bg-[#eef3fe] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent";

/** First, last and the pages around the current one; null marks a gap. */
function pageList(current: number, count: number): (number | null)[] {
  const shown = [...Array(count).keys()].map((i) => i + 1).filter((n) => n === 1 || n === count || Math.abs(n - current) <= 1);
  return shown.flatMap((n, i) => (i && n - shown[i - 1] > 1 ? [null, n] : [n]));
}

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Without clients it is the page's loading state: the same frame, waiting for its rows. */
export function ClientResearch({ clients: loaded }: { clients?: Client[] }) {
  const clients = loaded ?? [];
  const { user, collapsed, toggle } = useStudio();
  // Empty on the server; the sidebar renders once the viewport is known.
  const size = useSyncExternalStore(subscribe, snapshot, () => "");
  const [vw, vh] = size.split("x").map(Number);
  const compact = vw / vh < 1.2 || vw < 900 || vh < 500;
  const s = studioScale(vw, vh, collapsed);
  const left = size && !compact ? (collapsed ? DASHBOARD_SIDEBAR.rail : DASHBOARD_SIDEBAR.width) * s : 0;
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [requested, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(clients.length / pageSize));
  const page = Math.min(requested, pages); // the list may have shrunk
  const first = (page - 1) * pageSize;
  const rows = clients.slice(first, first + pageSize);
  // [label, value, icon, icon colours]; a dash while loading.
  const kpis = [
    ["Total projects", clients.length, Briefcase, "bg-[#052487] text-white"],
    ...STATUS_BOXES.map(([status, Icon]) => [`${status} clients`, clients.filter((c) => c.status === status).length, Icon, STATUS[status]] as const),
  ] as const;

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#edf1fd] text-[#0a1240]">
      {size && <Header title="Client Research" left={left} />}
      {size && !compact && (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: vw / s, height: vh / s, transform: `scale(${s})` }}>
          <Sidebar g={DASHBOARD_SIDEBAR} active="Client Research" user={user} height={vh / s} collapsed={collapsed} onToggle={toggle} />
        </div>
      )}
      {size && (
        <div className="absolute bottom-0 right-0 flex flex-col gap-3 p-3 sm:p-4" style={{ left, top: HEADER_HEIGHT }}>
          <div className="grid shrink-0 grid-cols-2 items-center gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
            {kpis.map(([label, value, Icon, colours], i) => (
              <div key={label} className="relative isolate flex h-16 items-center gap-3 overflow-hidden rounded-2xl border border-[#dce3f5] bg-white px-3">
                <svg className="absolute inset-0 -z-10 h-full w-full" viewBox="0 0 200 64" preserveAspectRatio="none" fill={WAVES[i]} aria-hidden>
                  <path opacity=".08" d="M0 46C30 30 55 62 95 48S160 14 200 26V64H0Z" />
                  <path opacity=".12" d="M0 58C40 44 70 66 115 52S170 34 200 44V64H0Z" />
                  <path opacity=".1" d="M90 64C120 58 130 22 160 16S190 20 200 8V64Z" />
                </svg>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${colours}`}><Icon size={20} aria-hidden /></span>
                <p className="min-w-0 leading-tight">
                  <span className="block text-xl font-bold tabular-nums">{loaded ? value : "–"}</span>
                  <span className="block truncate text-xs text-[#56628c]">{label}</span>
                </p>
              </div>
            ))}
            <button type="button" title="Start new intake (not connected yet)" className="flex h-10 shrink-0 cursor-pointer items-center gap-2 col-span-2 justify-center justify-self-end lg:col-span-1 rounded-full bg-[#0b5cf5] px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(11,92,245,.3)] hover:brightness-110">
            <Plus size={18} aria-hidden /> Start New Intake
          </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[#dce3f5] bg-white">
            {/* Keyed so that each page starts scrolled to the top. */}
            <div key={`${page}-${pageSize}`} className="min-h-0 flex-1 overflow-auto">
            {/* Rows stretch to fill the height only on a full page, so a short last page stays compact. */}
            <table className={`${rows.length === pageSize ? "h-full" : ""} w-full whitespace-nowrap text-left text-sm leading-tight`}>
              <thead className="sticky top-0 bg-[#052487] text-white">
                <tr>
                  {COLUMNS.map(([column, Icon]) => (
                    <th key={column} scope="col" className="h-11 px-4 py-1 font-semibold">
                      <span className="flex items-center gap-2"><Icon size={16} aria-hidden />{column}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} className="border-t border-[#e8edfa] hover:bg-[#f8faff]">
                    <th scope="row" className="px-4 py-0 font-semibold">
                      <span className="flex items-center gap-2.5">
                        {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG, nothing to optimise */}
                        {c.logo && <img src={`data:image/svg+xml,${encodeURIComponent(c.logo)}`} alt="" width={28} height={28} />}
                        {c.name}
                      </span>
                    </th>
                    <td className="px-4 py-0">{c.industry}</td>
                    <td className="px-4 py-0">{c.city}</td>
                    <td className="px-4 py-0">
                      {c.contactName}
                      <span className="block text-xs text-[#56628c]">{c.contactEmail}</span>
                    </td>
                    <td className="px-4 py-0">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS[c.status]}`}>{c.status}</span>
                    </td>
                    <td className="px-4 py-0 tabular-nums">{money.format(c.annualValue)}</td>
                    <td className="px-4 py-0">{date.format(new Date(c.lastContacted))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loaded && <p role="status" className="p-6 text-center text-sm text-[#56628c]">Loading clients…</p>}
            {loaded?.length === 0 && <p className="p-6 text-center text-sm text-[#56628c]">No clients yet.</p>}
            </div>
            {clients.length > 0 && (
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#dce3f5] px-4 py-2 text-sm">
                <p className="text-[#56628c]" aria-live="polite">
                  Showing {first + 1}–{first + rows.length} of {clients.length}
                </p>
                <label className="flex items-center gap-2 text-[#56628c]">
                  Rows per page
                  <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} className="h-8 cursor-pointer rounded-lg border border-[#d5def5] bg-white px-2 font-semibold text-[#0a1240]">
                    {PAGE_SIZES.map((n) => <option key={n}>{n}</option>)}
                  </select>
                </label>
                <nav aria-label="Pagination" className="flex items-center gap-1">
                  <button type="button" className={PAGE_BUTTON} disabled={page === 1} onClick={() => setPage(page - 1)} aria-label="Previous page"><ChevronLeft size={16} aria-hidden /></button>
                  {pageList(page, pages).map((n, i) => n === null ? (
                    <span key={`gap-${i}`} className="px-1 text-[#56628c]">…</span>
                  ) : (
                    <button key={n} type="button" className={`${PAGE_BUTTON} ${n === page ? "border-[#052487] bg-[#052487] text-white hover:bg-[#052487]" : ""}`} aria-current={n === page ? "page" : undefined} onClick={() => setPage(n)}>{n}</button>
                  ))}
                  <button type="button" className={PAGE_BUTTON} disabled={page === pages} onClick={() => setPage(page + 1)} aria-label="Next page"><ChevronRight size={16} aria-hidden /></button>
                </nav>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
