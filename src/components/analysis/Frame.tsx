"use client";

import { ChevronLeft, ChevronRight, Plus, Search, type LucideIcon } from "lucide-react";
import { createContext, useContext, useSyncExternalStore, type ComponentProps, type ReactNode } from "react";
import { Header, HEADER_HEIGHT } from "@/components/layout/Header";
import { DASHBOARD_SIDEBAR, Sidebar, studioScale } from "@/components/layout/Sidebar";
import { useStudio } from "@/components/layout/Studio";

/* The mockups' body beside the sidebar and under the header, in their own pixels. */
const BODY_W = 1400;
const BODY_H = 780;

export const PANEL = "rounded-2xl border border-[#e0e6f8] bg-white shadow-[0_4px_16px_rgba(40,70,170,.07)]";

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const snapshot = () => `${document.documentElement.clientWidth}x${window.innerHeight}`;

/** What every page of a section opens with, such as a project's name and tabs. */
export const FrameTop = createContext<ReactNode>(null);

/** The shared header and sidebar, and a body that is scaled to the screen and then fills all of it. */
export function Frame({ title, children }: { title: ComponentProps<typeof Sidebar>["active"]; children: ReactNode }) {
  const { user, collapsed, toggle } = useStudio();
  const top = useContext(FrameTop);
  // Empty on the server; the page renders once the viewport is known.
  const size = useSyncExternalStore(subscribe, snapshot, () => "");
  const [vw, vh] = size.split("x").map(Number);
  const compact = vw / vh < 1.2 || vw < 900 || vh < 500;
  const s = studioScale(vw, vh, collapsed);
  const left = size && !compact ? (collapsed ? DASHBOARD_SIDEBAR.rail : DASHBOARD_SIDEBAR.width) * s : 0;
  const width = vw - left;
  const height = vh - HEADER_HEIGHT;
  const z = Math.min(width / BODY_W, height / BODY_H);
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#edf1fd] text-[#071358]">
      {size && <Header title={title} left={left} />}
      {size && !compact && (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: vw / s, height: vh / s, transform: `scale(${s})` }}>
          <Sidebar g={DASHBOARD_SIDEBAR} active={title} user={user} height={vh / s} collapsed={collapsed} onToggle={toggle} />
        </div>
      )}
      {size && (
        // Clipped when scaled: the body's unscaled layout box is larger than what is drawn, and would scroll into blank space.
        <div className={`absolute bottom-0 right-0 ${compact ? "overflow-auto" : "overflow-clip"}`} style={{ left, top: HEADER_HEIGHT }}>
          {compact ? (
            <div className="flex min-h-full flex-col gap-3 p-3">{top}{children}</div>
          ) : (
            <div className="flex origin-top-left flex-col gap-3 p-4" style={{ width: width / z, height: height / z, transform: `scale(${z})` }}>{top}{children}</div>
          )}
        </div>
      )}
    </main>
  );
}

/** What the page is about, its search box and its main action. */
export function Intro({ text, placeholder, query, onQuery, action, onAction, between, children }: {
  text: string; placeholder: string; query: string; onQuery: (query: string) => void; action: string;
  /** Without it the main button is disabled, as while rows load. */
  onAction?: () => void;
  /** Shown between the description and the filters, such as section tabs. */
  between?: ReactNode;
  /** The filter chips. */
  children: ReactNode;
}) {
  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <p className="text-[17px] font-medium">{text}</p>
        <label className="flex h-11 w-[400px] max-w-full items-center gap-3 rounded-full border border-[#e0e6f8] bg-white px-4 shadow-[0_3px_14px_rgba(40,70,170,.1)]">
          <Search size={21} aria-hidden />
          <input type="search" aria-label={placeholder} placeholder={placeholder} value={query} onChange={(e) => onQuery(e.target.value)} className="min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-[#27346f]" />
        </label>
      </div>
      {between}
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        {children}
        {action && <button type="button" onClick={onAction} disabled={!onAction} className="disabled:opacity-60 flex h-12 cursor-pointer items-center gap-3 rounded-xl bg-[#0a3df5] px-6 text-[17px] font-bold text-white shadow-[0_6px_16px_rgba(10,61,245,.3)] hover:brightness-110">
          <Plus size={24} aria-hidden /> {action}
        </button>}
      </div>
    </>
  );
}

/** A page's sections. */
export function Tabs({ tabs, active, onChange }: { tabs: readonly (readonly [string, LucideIcon])[]; active: string; onChange: (tab: string) => void }) {
  return (
    <nav aria-label="Sections" className="flex w-full shrink-0 gap-1 overflow-x-auto rounded-xl bg-[#0a3df5] p-1">
      {tabs.map(([label, Icon]) => (
        <button key={label} type="button" aria-current={label === active ? "page" : undefined} onClick={() => onChange(label)} className={`flex h-11 flex-1 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg ${tabs.length > 6 ? "gap-1.5 px-2" : "gap-2 px-4"} text-[15px] font-bold text-white ${label === active ? "bg-[#04277c] shadow-[inset_0_-3px_0_#fff]" : "hover:bg-white/15"}`}>
          <Icon size={21} aria-hidden />{label}
        </button>
      ))}
    </nav>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`h-12 cursor-pointer rounded-xl border px-5 text-[17px] font-bold shadow-[0_3px_10px_rgba(40,70,170,.1)] hover:brightness-95 ${on ? "border-[#0a3df5] bg-[#0a3df5] text-white" : "border-[#e0e6f8] bg-white"}`}>
      {children}
    </button>
  );
}

const PAGE = "flex h-10 min-w-11 cursor-pointer items-center justify-center rounded-[9px] border px-2 text-[16px] font-bold disabled:cursor-default";

/** The row count and page buttons under a table. */
export function Pager({ summary, page, pages, onPage }: { summary: string; page: number; pages: number; onPage: (page: number) => void }) {
  // Seven slots, as in the mockup: the ends, the pages around the current one, and gaps.
  const numbers: (number | null)[] = pages <= 7 ? [...Array(pages).keys()].map((i) => i + 1)
    : page <= 4 ? [1, 2, 3, 4, 5, null, pages]
    : page >= pages - 3 ? [1, null, pages - 4, pages - 3, pages - 2, pages - 1, pages]
    : [1, null, page - 1, page, page + 1, null, pages];
  return (
    <div className={`${PANEL} flex shrink-0 flex-wrap items-center justify-between gap-2 px-5 py-3`}>
      <p className="text-[16px] font-medium" aria-live="polite">{summary}</p>
      <nav aria-label="Pagination" className="flex items-center gap-2">
        <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)} className={`${PAGE} border-[#dfe5f8]`}><ChevronLeft size={20} aria-hidden /></button>
        {numbers.map((n, i) => n === null ? (
          <span key={`gap-${i}`} className="px-2 font-bold">…</span>
        ) : (
          <button key={n} type="button" aria-current={n === page ? "page" : undefined} onClick={() => onPage(n)} className={`${PAGE} ${n === page ? "border-[#0a3df5] bg-[#0a3df5] text-white" : "border-[#dfe5f8]"}`}>{n}</button>
        ))}
        <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => onPage(page + 1)} className={`${PAGE} border-[#dfe5f8]`}><ChevronRight size={20} aria-hidden /></button>
      </nav>
    </div>
  );
}
