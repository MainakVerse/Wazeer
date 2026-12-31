"use client";

import { Fragment, useState, useSyncExternalStore } from "react";
import { Header, HEADER_HEIGHT } from "@/components/layout/Header";
import { DASHBOARD_SIDEBAR, Sidebar, studioScale } from "@/components/layout/Sidebar";
import { useStudio } from "@/components/layout/Studio";
import { Burn, Engagements, FilterChips, Heatmap, Kpis, Radar, Regions, Renewals, Stages, Stretch, Trend } from "./cards";
import { Filters, NO_FILTER } from "./data";

/* The design is 1672 x 941: a 262px column for the sidebar, then content from x = 288 to 1656.
   The sidebar is drawn wider than in the design, and the content stretches to the screen. */
const ORIGIN = 262;
const SIDE = DASHBOARD_SIDEBAR.width;
const RAIL = DASHBOARD_SIDEBAR.rail;
const CONTENT = 1656 - 288;
const PAD = 18;

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const snapshot = () => `${document.documentElement.clientWidth}x${window.innerHeight}`;

/** Narrow screens: each block is cropped from the design and stacked, at a readable size. */
const BLOCKS = [
  [288, 85, 322, 82, Kpis],
  [625, 85, 323, 82, Kpis],
  [963, 85, 339, 82, Kpis],
  [1317, 85, 339, 82, Kpis],
  [288, 187, 464, 254, Trend],
  [769, 187, 431, 254, Radar],
  [1216, 187, 440, 254, Stages],
  [288, 458, 407, 205, Regions],
  [712, 458, 453, 205, Heatmap],
  [1182, 458, 474, 205, Burn],
  [288, 679, 695, 228, Engagements],
  [1001, 679, 655, 228, Renewals],
] as const;

export function Dashboard() {
  const { user, collapsed, toggle } = useStudio();
  // Empty on the server; the canvas renders once the viewport is known.
  const size = useSyncExternalStore(subscribe, snapshot, () => "");
  const [vw, vh] = size.split("x").map(Number);
  const [filter, setFilter] = useState(NO_FILTER);
  const compact = vw / vh < 1.2 || vw < 900 || vh < 500;
  const side = collapsed ? RAIL : SIDE;
  const s = studioScale(vw, vh, collapsed);
  // Space left beside the sidebar, and spare height, both in design pixels.
  const main = vw / s - side;
  const k = (main - PAD * 2) / CONTENT;
  // The blocks run from y = 85 to 907; they start just under the header and share the spare height.
  const top = HEADER_HEIGHT / s + 12;
  const gap = (vh / s - top - (907 - 85) - 18) / 3;
  const stretch = { k, X: (x: number) => ORIGIN + PAD + (x - 288) * k };
  const rows = [
    <Kpis key="kpis" />,
    <Fragment key="charts"><Trend /><Radar /><Stages /></Fragment>,
    <Fragment key="maps"><Regions /><Heatmap /><Burn /></Fragment>,
    <Fragment key="tables"><Engagements /><Renewals /></Fragment>,
  ];

  return (
    <Filters value={{ filter, setFilter }}>
    <main className="dash relative h-dvh w-full overflow-hidden bg-[#edf1fd] text-[#0a1240]">
      {size && (
        <Header title="Dashboard" left={compact ? 0 : side * s}>
          {!compact && <div className="flex items-center gap-2"><FilterChips /></div>}
        </Header>
      )}
      {size && !compact && (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: vw / s, height: vh / s, transform: `scale(${s})` }}>
          <Sidebar g={DASHBOARD_SIDEBAR} active="Dashboard" user={user} height={vh / s} collapsed={collapsed} onToggle={toggle} />
          <div className="absolute top-0" style={{ left: side - ORIGIN }}>
            <Stretch value={stretch}>
              {rows.map((row, i) => (
                <div key={i} className="absolute left-0" style={{ top: top - 85 + i * gap }}>{row}</div>
              ))}
            </Stretch>
          </div>
        </div>
      )}
      {size && compact && (
        <div className="h-full overflow-y-auto pb-3 [--card-shadow:0_2px_6px_rgba(30,64,160,.18)]" style={{ paddingTop: HEADER_HEIGHT + 12 }}>
          <div className="sticky top-0 z-20 flex flex-wrap items-center gap-2 px-4 pb-2 empty:hidden"><FilterChips /></div>
          {BLOCKS.map(([x, y, w, h, Block], i) => {
            // Never shrink below 70%; wider blocks pan sideways instead.
            const k = Math.min(1.3, Math.max(0.7, (vw - 16) / w));
            return (
              <div key={i} className="mb-3 overflow-x-auto px-2">
                <div className="relative mx-auto overflow-hidden" style={{ width: (w + 12) * k, height: (h + 16) * k }}>
                  <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${k}) translate(${6 - x}px,${4 - y}px)` }}>
                    <Block />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
    </Filters>
  );
}
