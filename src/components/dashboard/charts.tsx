"use client";

import type { ReactNode } from "react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ComposedChart, Line, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  Radar, RadarChart, Rectangle, Sankey, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from "recharts";

/* Recharts plots, sized and placed in design pixels. Labels and legends live in cards.tsx. */

function At({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return <div className="absolute" style={{ left: x, top: y }}>{children}</div>;
}

const TIP = {
  wrapperStyle: { zIndex: 30, outline: "none" },
  contentStyle: { border: "1px solid #d5def5", borderRadius: 10, boxShadow: "0 8px 24px rgba(52,96,200,.22)", fontSize: 12, fontWeight: 600, padding: "6px 10px" },
  labelStyle: { color: "#0a1240", fontWeight: 700 },
  itemStyle: { padding: 0 },
} as const;

const MARGIN = { top: 0, right: 0, bottom: 0, left: 0 };

/* ---------- Delivery health trend ---------- */

export function TrendChart({ x, y, width, height, data, colors }: {
  x: number; y: number; width: number; height: number; data: Record<string, string | number | null>[]; colors: Record<"Delivery" | "Quality" | "Budget", string>;
}) {
  return (
    <At x={x} y={y}>
      <AreaChart width={width} height={height} data={data} margin={MARGIN}>
        <defs>
          {Object.entries(colors).map(([key, c]) => (
            <linearGradient key={key} id={`trend-${key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c} stopOpacity={0.22} />
              <stop offset="1" stopColor={c} stopOpacity={0.03} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke="#cbd7f1" />
        <XAxis dataKey="week" hide />
        <YAxis domain={[50, 100]} ticks={[50, 60, 70, 80, 90, 100]} hide />
        <Tooltip {...TIP} formatter={(v) => `${v}%`} cursor={{ stroke: "#8ea4d8", strokeDasharray: "4 4" }} />
        {Object.entries(colors).map(([key, c], i) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stroke={c}
            strokeWidth={2.6}
            fill={`url(#trend-${key})`}
            dot={{ r: 4.6, fill: "#fff", stroke: c, strokeWidth: 2.6, fillOpacity: 1 }}
            activeDot={{ r: 7, fill: c, stroke: "#fff", strokeWidth: 3 }}
            animationDuration={1200}
            animationBegin={i * 200}
          />
        ))}
      </AreaChart>
    </At>
  );
}

/* ---------- Radar ---------- */

/** Centred on (cx, cy). `focus` fades the other series, driven by the legend. */
export function RadarPlot({ cx, cy, color, focus, data }: {
  cx: number; cy: number; color: string; focus: string; data: { metric: string; portfolio: number | null; target: number }[];
}) {
  return (
    <At x={cx - 100} y={cy - 90}>
      <RadarChart width={200} height={180} data={data} cx={100} cy={90} outerRadius={81} startAngle={90} endAngle={-270} margin={MARGIN}>
        <PolarGrid stroke="#aab7d8" polarRadius={[53, 81]} />
        <PolarAngleAxis dataKey="metric" tick={false} axisLine={false} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar name="Industry Target" dataKey="target" stroke="#a9ccfb" strokeWidth={1.5} fill="#a9ccfb" fillOpacity={focus === "target" ? 0.55 : 0.12} strokeOpacity={focus === "portfolio" ? 0.3 : 1} animationDuration={900} />
        <Radar
          name="Wazeer Portfolio"
          dataKey="portfolio"
          stroke={color}
          strokeWidth={2.4}
          fill="#4f9dff"
          fillOpacity={focus === "target" ? 0.1 : focus === "portfolio" ? 0.6 : 0.4}
          strokeOpacity={focus === "target" ? 0.3 : 1}
          dot={{ r: 3.6, fill: "#fff", stroke: color, strokeWidth: 2.4, fillOpacity: 1 }}
          activeDot={{ r: 6, fill: color, stroke: "#fff", strokeWidth: 2.5 }}
          animationDuration={1200}
          animationBegin={200}
        />
        <Tooltip {...TIP} formatter={(v) => `${v}%`} />
      </RadarChart>
    </At>
  );
}

/* ---------- Stage flow ---------- */

/** Equal-width flows from one source to each stage; rows are 32px apart. */
export function StageFlow({ x, y, width, colors, active, onActive, onSelect }: {
  x: number; y: number; width: number; colors: readonly string[]; active: number;
  onActive: (i: number) => void; onSelect: (i: number) => void;
}) {
  const data = {
    nodes: [{ name: "Engagements" }, ...colors.map((_, i) => ({ name: String(i) }))],
    links: colors.map((_, i) => ({ source: 0, target: i + 1, value: 1 })),
  };
  return (
    <At x={x} y={y}>
      <Sankey
        width={width}
        height={174}
        data={data}
        nodeWidth={1}
        nodePadding={18}
        sort={false}
        iterations={0}
        margin={MARGIN}
        node={<g />}
        link={({ sourceX, sourceY, targetX, targetY, index }) => {
          // Gather the flows more tightly where they leave the circle.
          const from = 87 + (sourceY - 87) * 0.5;
          const mid = (sourceX + targetX) / 2;
          return (
            <path
              d={`M${sourceX} ${from} C${mid} ${from} ${mid} ${targetY} ${targetX} ${targetY}`}
              pathLength={1}
              fill="none"
              stroke={colors[index]}
              strokeWidth={active === index ? 18 : 14}
              strokeOpacity={active === index ? 0.75 : active < 0 ? 0.3 : 0.12}
              className="draw-in cursor-pointer"
              style={{ animationDelay: `${index * 90}ms` }}
              onMouseEnter={() => onActive(index)}
              onMouseLeave={() => onActive(-1)}
              onClick={() => onSelect(index)}
            />
          );
        }}
      />
    </At>
  );
}

/* ---------- Region bars ---------- */

export function RegionChart({ x, y, width, data, selected, onSelect }: {
  x: number; y: number; width: number; data: { name: string; share: number; fill: string }[];
  selected: string | null; onSelect: (i: number) => void;
}) {
  return (
    <At x={x} y={y}>
      <BarChart width={width} height={132.5} data={data} layout="vertical" margin={MARGIN} barCategoryGap={0}>
        {/* 28% fills 60 of the design's 78px track; larger shares rescale. */}
        <XAxis type="number" domain={[0, Math.max(36.4, ...data.map((d) => d.share))]} hide />
        <YAxis type="category" dataKey="name" hide />
        <Tooltip {...TIP} formatter={(v) => `${v}%`} cursor={{ fill: "rgba(11,92,245,.08)" }} />
        <Bar
          dataKey="share"
          name="Share"
          barSize={12}
          radius={6}
          background={{ fill: "#d3e0fb", radius: 6 }}
          shape={(p) => <Rectangle {...p} fill={data[p.index].fill} fillOpacity={selected && data[p.index].name !== selected ? 0.3 : 1} />}
          activeBar={(p) => <Rectangle {...p} fill="#0838b8" />}
          animationDuration={1100}
          className="cursor-pointer"
          onClick={(_, i) => onSelect(i)}
        />
      </BarChart>
    </At>
  );
}

/* ---------- Risk heatmap ---------- */

export type Risk = { col: number; row: number; fill: string; engagement: string; risk: string; level: string; dim: boolean };

/** Five columns by five rows; cells sit 25px apart vertically. */
export function RiskChart({ x, y, width, cell, data, onSelect }: {
  x: number; y: number; width: number; cell: number; data: Risk[]; onSelect: (engagement: string) => void;
}) {
  return (
    <At x={x} y={y}>
      <ScatterChart width={width} height={125} margin={MARGIN}>
        <XAxis type="number" dataKey="col" domain={[-0.5, 4.5]} hide />
        <YAxis type="number" dataKey="row" domain={[-0.5, 4.5]} reversed hide />
        <Tooltip
          {...TIP}
          cursor={false}
          content={({ active, payload }) => {
            const d = active ? (payload?.[0]?.payload as Risk | undefined) : undefined;
            return d ? (
              <div style={TIP.contentStyle} className="whitespace-nowrap bg-white">
                <b>{d.engagement}</b>
                <div>{d.risk} risk: {d.level}</div>
              </div>
            ) : null;
          }}
        />
        <Scatter
          data={data}
          isAnimationActive={false}
          shape={(p: { cx?: number; cy?: number; payload?: Risk }) => (
            <rect
              x={(p.cx ?? 0) - cell / 2}
              y={(p.cy ?? 0) - 10}
              width={cell}
              height={20}
              rx={4}
              fill={p.payload?.fill}
              fillOpacity={p.payload?.dim ? 0.3 : 1}
              onClick={() => p.payload && onSelect(p.payload.engagement)}
              className="pop-in heat-cell"
              style={{ animationDelay: `${((p.payload?.row ?? 0) + (p.payload?.col ?? 0)) * 70}ms` }}
            />
          )}
        />
      </ScatterChart>
    </At>
  );
}

/* ---------- Budget burn ---------- */

export function BurnChart({ x, y, width, height, focus, data, max }: {
  x: number; y: number; width: number; height: number; focus: string; max: number;
  data: { month: string; Spend: number; Plan: number; Forecast: number }[];
}) {
  const fade = (key: string) => (focus && focus !== key ? 0.25 : 1);
  return (
    <At x={x} y={y}>
      <ComposedChart width={width} height={height} data={data} margin={MARGIN} barGap={2}>
        <defs>
          <linearGradient id="spend" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0a4fe8" />
            <stop offset="1" stopColor="#0ea5fb" />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#cbd7f1" />
        <XAxis dataKey="month" hide />
        <YAxis domain={[0, max]} ticks={[0, max / 4, max / 2, (max * 3) / 4, max]} allowDataOverflow hide />
        <Tooltip {...TIP} formatter={(v) => `₹${v} Cr`} cursor={{ fill: "rgba(11,92,245,.08)" }} />
        <Bar dataKey="Spend" barSize={19} radius={[3, 3, 0, 0]} fill="url(#spend)" fillOpacity={fade("Spend")} activeBar={{ stroke: "#06247f", strokeWidth: 1.5 }} animationDuration={1000} />
        <Bar dataKey="Plan" barSize={18} radius={[3, 3, 0, 0]} fill="#bcd5fa" fillOpacity={fade("Plan")} activeBar={{ stroke: "#3b82f6", strokeWidth: 1.5 }} animationDuration={1000} animationBegin={150} />
        <Line
          dataKey="Forecast"
          stroke="#7c22d8"
          strokeWidth={2.4}
          strokeDasharray="8 5"
          strokeOpacity={fade("Forecast")}
          dot={{ r: 3.6, fill: "#fff", stroke: "#7c22d8", strokeWidth: 2.2 }}
          activeDot={{ r: 6, fill: "#7c22d8", stroke: "#fff", strokeWidth: 2.5 }}
          animationDuration={1400}
          animationBegin={500}
        />
      </ComposedChart>
    </At>
  );
}
