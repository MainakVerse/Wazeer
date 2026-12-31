"use client";

import {
  ChartNoAxesColumn, ChevronsLeft, ChevronsRight, CodeXml, Database, Gauge, House,
  Infinity as InfinityIcon, Layers, LogOut, MessageSquareMore, Scale, Search, Settings, ShieldCheck, Target,
} from "lucide-react";
import Link from "next/link";
import { useId } from "react";
import { Box, Ic, Mark, T } from "@/components/hero/primitives";
import type { User } from "@/types/user";

/* Pages that do not exist yet point at the dashboard. */
const NAV = [
  ["Dashboard", House, "/dashboard"],
  ["AI Chatbot", MessageSquareMore, "/ai-chatbot"],
  ["Client Research", Search, "/client-research"],
  ["Intake", ChartNoAxesColumn, "/dashboard"],
  ["Discovery", Target, "/dashboard"],
  ["Project Management", Layers, "/dashboard"],
  ["Code Analysis", CodeXml, "/dashboard"],
  ["Security Analysis", ShieldCheck, "/dashboard"],
  ["Performance Analysis", Gauge, "/dashboard"],
  ["DevOps", InfinityIcon, "/dashboard"],
  ["Finance", Database, "/dashboard"],
  ["Legal", Scale, "/dashboard"],
  ["Settings", Settings, "/dashboard"],
] as const;

/** Measurements of the sidebar, in design pixels (941 tall). */
export type SidebarGeometry = {
  width: number;
  rail: number;
  logo: { x: number; y: number; w: number; tx: number; ty: number; s: number; tw: number };
  toggle: { right: number; y: number; r: number };
  /** [icon centre x, label x, centre y, label width] per NAV entry */
  rows: readonly (readonly [number, number, number, number])[];
  item: { x: number; inset: number; h: number; icon: number; font: number };
  user: { x: number; y: number; d: number; tx: number; ny: number; ns: number; sy: number; ss: number; sw: number };
};

export const DASHBOARD_SIDEBAR: SidebarGeometry = {
  width: 312,
  rail: 86,
  logo: { x: 28, y: 25, w: 46, tx: 88, ty: 39, s: 24, tw: 82 },
  toggle: { right: 16, y: 23, r: 10 },
  rows: [
    [54, 96, 120, 86], [54, 97, 171, 83], [54, 97, 218, 120], [54, 98, 266, 48], [55, 98, 313, 76],
    [55, 99, 360, 159], [55, 99, 407, 108], [55, 100, 454, 131], [56, 100, 501, 167], [56, 101, 546, 61],
    [56, 102, 593, 60], [56, 102, 641, 43], [56, 103, 691, 65],
  ],
  item: { x: 17, inset: 29, h: 46, icon: 28, font: 17.5 },
  user: { x: 29, y: 866, d: 44, tx: 89, ny: 876, ns: 15, sy: 899, ss: 13, sw: 66 },
};

/** Design width of a page beside its sidebar. */
const MAIN = 1410;

/** Every page scales by this, so the sidebar is the same size on all of them. */
export const studioScale = (vw: number, vh: number, collapsed: boolean) =>
  Math.min(vw / ((collapsed ? DASHBOARD_SIDEBAR.rail : DASHBOARD_SIDEBAR.width) + MAIN), vh / 941);

export async function logOut() {
  const response = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
  if (response?.ok) window.location.assign("/");
  else window.alert("Could not log out. Check your connection and try again.");
}

export const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

export function Sidebar({ g, active, user, height, collapsed, onToggle }: {
  g: SidebarGeometry; active: (typeof NAV)[number][0]; user: User; height: number; collapsed: boolean; onToggle: () => void;
}) {
  // Pages left behind stay mounted but hidden, so each sidebar needs its own gradient id.
  const wave = useId();
  const w = collapsed ? g.rail : g.width;
  const extra = height - 941;
  const { logo, item, user: u } = g;
  return (
    <aside
      className="absolute left-0 top-0 overflow-hidden"
      style={{ width: w, height, background: "linear-gradient(170deg,#031a68 0%,#052487 45%,#0a3fc4 80%,#1d63ee 100%)", boxShadow: "6px 0 28px rgba(3,22,100,.38)" }}
    >
      <svg className="absolute bottom-0 left-0" width={g.width} height={440} viewBox="0 0 262 440" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={wave} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b82ff" stopOpacity=".75" />
            <stop offset="1" stopColor="#0b3fd0" stopOpacity=".1" />
          </linearGradient>
        </defs>
        <path className="sidebar-wave" d="M262 20 C230 70 170 80 165 140 S240 200 262 190 Z" fill={`url(#${wave})`} />
        <path className="sidebar-wave" d="M262 130 C240 260 110 250 0 350 V440 H262 Z" fill={`url(#${wave})`} />
        <path className="sidebar-wave" d="M262 230 C220 340 90 320 0 410 V440 H262 Z" fill={`url(#${wave})`} />
      </svg>

      <Mark x={logo.x} y={logo.y} w={logo.w} tone="white" />
      {!collapsed && <T x={logo.tx} y={logo.ty} s={logo.s} w={logo.tw} b={700} c="#fff">Wazeer</T>}
      <button
        type="button"
        onClick={onToggle}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="absolute flex cursor-pointer items-center justify-center border border-white/25 bg-white/10 text-white shadow-[0_4px_12px_rgba(0,0,30,.4)] hover:bg-white/20"
        style={{ left: collapsed ? (g.rail - 32) / 2 : g.width - g.toggle.right - 32, top: collapsed ? 58 : g.toggle.y, width: 32, height: 32, borderRadius: g.toggle.r }}
      >
        {collapsed ? <ChevronsRight size={20} /> : <ChevronsLeft size={20} />}
      </button>

      <nav>
        {NAV.map(([label, Icon, href], i) => {
          const [ix, tx, y, tw] = g.rows[i];
          const on = label === active;
          return (
            <Link key={label} href={href} prefetch aria-current={on ? "page" : undefined} aria-label={label} title={label}>
              <Box
                x={item.x} y={y - item.h / 2} w={w - (collapsed ? item.x * 2 : item.inset)} h={item.h} r={12}
                bg={on ? "#fff" : undefined}
                style={on ? { boxShadow: "0 8px 20px rgba(0,8,50,.45), 0 2px 5px rgba(0,8,50,.3)" } : undefined}
              />
              <Ic i={Icon} x={collapsed ? g.rail / 2 : ix} y={y} s={item.icon} c={on ? "#000" : "#fff"} />
              {!collapsed && <T x={tx} y={y} s={item.font} w={tw} c={on ? "#000" : "#fff"}>{label}</T>}
            </Link>
          );
        })}
      </nav>

      <Box x={u.x} y={u.y + extra} w={u.d} h={u.d} r={u.d / 2} bg="linear-gradient(135deg,#2a35e8,#7a2ff2)" style={{ boxShadow: "0 0 0 3px rgba(120,150,255,.35), 0 8px 18px rgba(0,8,50,.45)" }}>
        <span className="flex h-full items-center justify-center text-[18px] font-bold text-white">{initials(user.name)}</span>
      </Box>
      {!collapsed && (
        <>
          <div className="absolute truncate font-bold text-white" style={{ left: u.tx, top: u.ny - 11 + extra, width: g.width - u.tx - 52, fontSize: u.ns, lineHeight: "22px" }}>{user.name}</div>
          <T x={u.tx} y={u.sy + extra} s={u.ss} w={u.sw} b={500} c="#dbe6ff">Workspace</T>
          <button type="button" onClick={logOut} aria-label="Log out" title="Log out" className="absolute cursor-pointer rounded-lg p-1.5 text-white hover:bg-white/20" style={{ left: g.width - 50, top: u.y + 6 + extra }}>
            <LogOut size={20} />
          </button>
        </>
      )}
    </aside>
  );
}
