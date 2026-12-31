import {
  ArrowDown, ArrowRight, ArrowUp, Calendar, CircleCheck, Clock3, Info, Layers, RefreshCcwDot, TriangleAlert, X as Close,
} from "lucide-react";
import Image from "next/image";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Box, Ic, INK, T } from "@/components/hero/primitives";
import { BurnChart, RadarPlot, RegionChart, RiskChart, StageFlow, TrendChart } from "./charts";
import { ENGAGEMENTS, mean, REGIONS, rupees, select, STAGES, sum, useFilters, type Engagement } from "./data";

/* All coordinates are pixels of the 1672 x 941 design. */

const BLUE = "#0b5cf5";
const PURPLE = "#8b2ff0";
const AMBER = "#fbbf17";
const GREEN = "#138a3e";
const RED = "#e0222c";

const CARD_SHADOW = "var(--card-shadow, 0 14px 32px rgba(30,64,160,.18), 0 3px 8px rgba(30,64,160,.12)), inset 0 0 0 2px rgba(255,255,255,.9)";
const LIFT = "0 3px 8px rgba(30,64,160,.24)";

/** Maps a design x onto the space available. Text and icons keep their shape; boxes and charts widen. */
export const Stretch = createContext({ k: 1, X: (x: number) => x });
const useStretch = () => useContext(Stretch);

/** Carries a rigid cluster along with the point it is anchored to. */
export function Move({ at, children }: { at: number; children: ReactNode }) {
  const { X } = useStretch();
  return <div className="absolute top-0" style={{ left: X(at) - at }}>{children}</div>;
}

/** SVG content that widens with the layout. Strokes need vectorEffect. */
function Wide({ children }: { children: ReactNode }) {
  const { k, X } = useStretch();
  return <g transform={`translate(${X(0)} 0) scale(${k} 1)`}>{children}</g>;
}

function Panel({ x, w, ...p }: { x: number; y: number; w: number; h: number; r: number }) {
  const { k, X } = useStretch();
  return <Box x={X(x)} w={w * k} bg="rgba(252,253,255,.9)" style={{ boxShadow: CARD_SHADOW }} {...p} />;
}

/** Full-design SVG layer, so paths share the mockup's coordinates. */
function Draw({ children }: { children: ReactNode }) {
  return (
    <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={1672} height={941} viewBox="0 0 1672 941" fill="none" aria-hidden>
      {children}
    </svg>
  );
}

function Title({ x, y, w, children }: { x: number; y: number; w: number; children: string }) {
  return (
    <Move at={x}>
      <T x={x} y={y} s={18} w={w} b={700}>{children}</T>
      <Ic i={Info} x={x + w + 18} y={y} s={17} />
    </Move>
  );
}

function Pill({ x, y, w, h = 20, bg, c = INK, s = 12, children }: {
  x: number; y: number; w: number; h?: number; bg: string; c?: string; s?: number; children: ReactNode;
}) {
  return (
    <Box x={x} y={y} w={w} h={h} r={h / 2} bg={bg} style={{ color: c, fontSize: s, fontWeight: 600, boxShadow: LIFT }}>
      <span className="flex h-full items-center justify-center gap-1 whitespace-nowrap">{children}</span>
    </Box>
  );
}

function Dot({ x, y, r, c }: { x: number; y: number; r: number; c: string }) {
  return <Box x={x - r} y={y - r} w={r * 2} h={r * 2} r={r} bg={c} style={{ boxShadow: LIFT }} />;
}

/** A text label that remounts when it changes, so no stale width fit is carried over. */
function Value({ w, children, ...p }: { x: number; y: number; s: number; w?: number; b?: number; c?: string; children: string }) {
  return <T key={children} w={w} {...p}>{children}</T>;
}

function Empty({ x, y }: { x: number; y: number }) {
  return (
    <div className="pointer-events-none absolute -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#5a678f] shadow-md" style={{ left: x, top: y }}>
      No matching engagements
    </div>
  );
}

/** What the dashboard is filtered to, with a way out of each. */
export function FilterChips() {
  const { filter, toggle, clear, active } = useFilters();
  if (!active) return null;
  const chip = "flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-[#0b5cf5] px-3 py-1 text-xs font-semibold text-white shadow-[0_3px_8px_rgba(30,64,160,.3)]";
  return (
    <>
      {(["stage", "region", "name"] as const).map((key) =>
        filter[key] && (
          <button key={key} type="button" className={chip} onClick={() => toggle(key, filter[key])} aria-label={`Remove filter ${filter[key]}`}>
            {filter[key]} <Close size={13} aria-hidden />
          </button>
        ),
      )}
      <button type="button" className="cursor-pointer whitespace-nowrap text-xs font-bold text-[#0b5cf5] hover:underline" onClick={clear}>
        Clear
      </button>
    </>
  );
}

/* ---------- KPI row ---------- */

export function Kpis() {
  const { filter, active } = useFilters();
  const list = select(filter);
  const n = list.length;
  const cards = [
    { x: 288, w: 322, icon: Layers, tint: "#d8eaff", c: BLUE, value: String(n), vw: 35, label: "Active Engagements", lw: 125, wave: "#8ec5ff" },
    { x: 625, w: 323, icon: CircleCheck, tint: "#e2e0fd", c: "#3b2fe0", value: n ? `${mean(list, (e) => e.onTime).toFixed(1)}%` : "–", vw: 82, label: "On-time Task Completion", lw: 150, wave: "#cbbcfb" },
    { x: 963, w: 339, icon: Layers, tint: "#dde6ff", c: BLUE, value: rupees(sum(list, (e) => e.agreed)), vw: 162, label: "Active Contract Value", lw: 133, wave: "#a9c4ff" },
    { x: 1317, w: 339, icon: RefreshCcwDot, tint: "#e9defd", c: "#6d28d9", value: n ? `${Math.round(mean(list, (e) => e.intake))} days` : "–", vw: 96, label: "Intake to Approved SOW", lw: 152, wave: "#d3bcfb" },
  ];
  const deltas = [
    { x: 544, w: 52, up: true, text: "+3" },
    { x: 857, w: 77, up: true, text: "+7.6 pp" },
    null,
    { x: 1560, w: 81, up: false, text: "–3 days" },
  ];
  return (
    <>
      {cards.map((k, i) => {
        // The changes against last period are only known for the whole portfolio.
        const d = active ? null : deltas[i];
        return (
          <div key={k.label}>
            <Panel x={k.x} y={85} w={k.w} h={82} r={18} />
            <Draw>
              <Wide><path
                d={`M${k.x + k.w * 0.55} 166 C${k.x + k.w * 0.68} 163 ${k.x + k.w * 0.7} 144 ${k.x + k.w * 0.8} 142 S${k.x + k.w * 0.9} 136 ${k.x + k.w - 1} 126 V150 Q${k.x + k.w - 1} 166 ${k.x + k.w - 18} 166 Z`}
                fill={k.wave}
                opacity=".38"
              /></Wide>
            </Draw>
            <Move at={k.x}>
            <Dot x={k.x + 41} y={125} r={28} c={k.tint} />
            <Ic i={k.icon} x={k.x + 41} y={125} s={34} c={k.c} sw={2.4} />
            <Value x={k.x + 81} y={114} s={29} w={active ? undefined : k.vw} b={700}>{k.value}</Value>
            <T x={k.x + 81} y={142} s={14.5} w={k.lw} b={500}>{k.label}</T>
            </Move>
            {d && (
              <Move at={k.x + k.w}>
              <Pill x={d.x} y={104} w={d.w} h={24} bg="#d5f5e3" c={GREEN} s={13}>
                {d.up ? <ArrowUp size={13} strokeWidth={2.8} /> : <ArrowDown size={13} strokeWidth={2.8} />}
                {d.text}
              </Pill>
              </Move>
            )}
          </div>
        );
      })}
    </>
  );
}

/* ---------- Delivery health trend ---------- */

export function Trend() {
  const { X } = useStretch();
  const { filter } = useFilters();
  const list = select(filter);
  const weeks = [["Sep 1", 70, 62, 55], ["Sep 8", 79, 70, 64], ["Sep 15", 80, 71, 65], ["Sep 22", 86, 80, 72], ["Sep 29", 92, 81, 76]] as const;
  const offset = { d: mean(list, (e) => e.delivery), q: mean(list, (e) => e.quality), b: mean(list, (e) => e.budget) };
  const at = (base: number, by: number) => (list.length ? Math.round(Math.min(100, Math.max(50, base + by))) : null);
  const data = weeks.map(([week, d, q, b]) => ({ week, Delivery: at(d, offset.d), Quality: at(q, offset.q), Budget: at(b, offset.b) }));
  const last = data[data.length - 1];
  const badges = [["Delivery", last.Delivery, 293, BLUE], ["Quality", last.Quality, 323, PURPLE], ["Budget", last.Budget, 350, AMBER]] as const;
  return (
    <>
      <Panel x={288} y={187} w={464} h={254} r={18} />
      <Title x={305} y={210} w={178}>Delivery Health Trend</Title>
      <Move at={520}>
      {[["Delivery", 415, 427, 49, BLUE], ["Quality", 512, 524, 43, PURPLE], ["Budget", 605, 617, 44, AMBER]].map(
        ([label, dx, tx, w, c]) => (
          <div key={label}>
            <Dot x={dx as number} y={246} r={6} c={c as string} />
            <T x={tx as number} y={246} s={14} w={w as number} b={500}>{label as string}</T>
          </div>
        ),
      )}
      </Move>
      <Move at={310}>
      {["100%", "90%", "80%", "70%", "60%", "50%"].map((v, i) => (
        <T key={v} x={i ? 314 : 307} y={[273, 302, 329, 355, 381, 406][i]} s={13} w={i ? 27 : 35} b={500}>{v}</T>
      ))}
      </Move>
      <Box x={X(355)} y={274} w={X(679) - X(355)} h={134} style={{ border: "solid #bfcbea", borderWidth: "0 1px 1px" }} />
      <TrendChart data={data} x={X(355)} y={274} width={X(678) - X(355)} height={133} colors={{ Delivery: BLUE, Quality: PURPLE, Budget: AMBER }} />
      <Move at={680}>
      {badges.map(([key, value, y, c]) => (
        <Box key={key} x={694} y={y - 11} w={44} h={22} r={8} bg={c} style={{ boxShadow: LIFT }}>
          <span className="flex h-full items-center justify-center text-[13px] font-bold text-white">{value === null ? "–" : `${value}%`}</span>
        </Box>
      ))}
      </Move>
      {([["Sep 1", 343, 30], ["Sep 8", 421, 31], ["Sep 15", 498, 36], ["Sep 22", 579, 36], ["Sep 29", 656, 37]] as const).map(
        ([d, x, w]) => <Move key={d} at={x + w / 2}><T x={x} y={422} s={13} w={w} b={500}>{d}</T></Move>,
      )}
    </>
  );
}

/* ---------- Radar ---------- */

export function Radar() {
  const [focus, setFocus] = useState("");
  const { filter } = useFilters();
  const list = select(filter);
  const metrics = [["Delivery", 72], ["Quality", 73], ["Security", 75], ["Performance", 66], ["Cost", 67], ["Client Health", 54], ["Team Utilization", 70]] as const;
  const data = metrics.map(([metric, base], i) => ({
    metric,
    portfolio: list.length ? Math.round(Math.min(100, Math.max(0, base + mean(list, (e) => e.radar[i])))) : null,
    target: 65,
  }));
  return (
    <>
      <Panel x={769} y={187} w={431} h={254} r={18} />
      <Title x={785} y={209} w={260}>Engagement Performance Radar</Title>
      <Move at={950}>
      <RadarPlot data={data} cx={950} cy={334} color={BLUE} focus={focus} />
      {([
        ["Delivery", 929, 238, 44], ["Quality", 1029, 281, 40], ["Security", 1039, 361, 43], ["Performance", 1000, 418, 72],
        ["Cost", 876, 418, 25], ["Client Health", 789, 362, 70], ["Team", 834, 278, 30], ["Utilization", 810, 292, 54],
      ] as const).map(([label, x, y, w]) => <T key={label} x={x} y={y} s={12.5} w={w}>{label}</T>)}
      </Move>
      <Move at={1180}>
      {([["portfolio", "Wazeer Portfolio", 314, 76, BLUE], ["target", "Industry Target", 337, 75, "#a9ccfb"]] as const).map(([key, label, y, w, c]) => (
        <div key={key} className="cursor-pointer" onMouseEnter={() => setFocus(key)} onMouseLeave={() => setFocus("")}>
          <Dot x={1098} y={y} r={5.5} c={c} />
          <T x={1109} y={y} s={11} w={w}>{label}</T>
        </div>
      ))}
      </Move>
    </>
  );
}

/* ---------- Stage flow ---------- */

export function Stages() {
  const { X } = useStretch();
  const { filter, toggle } = useFilters();
  const pool = select(filter, "stage");
  const rows = ([
    ["Intake", 247, "#0a8cf5", 37], ["Plan", 278, "#a23cf2", 26], ["Build", 310, "#08a5ee", 31],
    ["Test", 341, "#1fc95b", 26], ["Deploy", 374, AMBER, 42], ["Renewal", 407, "#a855f7", 52],
  ] as const).map(([name, y, c, w]) => {
    const n = pool.filter((e) => e.stage === name).length;
    return [name, n, `${pool.length ? Math.round((n / pool.length) * 100) : 0}%`, y, c, w] as const;
  });
  const [hover, setHover] = useState(-1);
  const active = hover >= 0 ? hover : filter.stage ? STAGES.indexOf(filter.stage) : -1;
  const shown = rows[active];
  const choose = (i: number) => toggle("stage", STAGES[i]);
  const left = X(1232) - 1232;
  const right = X(1641) - 1641;
  return (
    <>
      <Panel x={1216} y={187} w={440} h={254} r={18} />
      <Title x={1231} y={210} w={215}>Stage Distribution &amp; Flow</Title>
      <StageFlow x={1318 + left} y={240} width={1456 + right - (1318 + left)} colors={rows.map((r) => r[4])} active={active} onActive={setHover} onSelect={choose} />
      <Move at={1232}>
      <Box x={1232} y={276} w={104} h={104} r={52} bg="#f8faff" style={{ boxShadow: "0 0 0 5px rgba(190,208,250,.5), 0 8px 24px rgba(52,96,200,.2)" }} />
      <div className="absolute flex flex-col items-center justify-center" style={{ left: 1232, top: 276, width: 104, height: 104 }} aria-live="polite">
        <span className="text-2xl font-bold leading-7">{shown ? shown[1] : pool.length}</span>
        <span className="text-xs font-medium">{shown ? shown[0] : "Engagements"}</span>
      </div>
      </Move>
      <Move at={1641}>
      {rows.map(([name, n, pct, y, c, w], i) => (
        <div key={name} className="cursor-pointer" onClick={() => choose(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(-1)}>
          <Box x={1464} y={y - 13} w={177} h={26} r={13} bg={active === i ? "#d6e3ff" : "#eaf0fd"} style={{ boxShadow: LIFT }} />
          <Dot x={1464} y={y} r={11} c={c} />
          <T x={1486} y={y} s={13.5} w={w} b={500}>{name}</T>
          <Value x={1564} y={y} s={14}>{String(n)}</Value>
          <Value x={pct.length > 3 ? 1596 : pct.length > 2 ? 1603 : 1609} y={y} s={14} b={500}>{pct}</Value>
          <button type="button" aria-pressed={filter.stage === name} aria-label={`Filter by ${name}`} className="absolute cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-[#0b5cf5]" style={{ left: 1452, top: y - 13, width: 189, height: 26 }} />
        </div>
      ))}
      </Move>
    </>
  );
}

/* ---------- Region map ---------- */

export function Regions() {
  const { X } = useStretch();
  const { filter, toggle } = useFilters();
  const pool = select(filter, "region");
  const rows = ([
    ["West", 525, 29, "#0b5cf5"], ["North", 551, 33, "#1d6cf6"], ["South", 577, 33, "#3b82f6"], ["East", 604, 24, "#5b97f7"], ["Central", 631, 40, "#6ea6f8"],
  ] as const).map(([name, y, w, fill]) => {
    const share = pool.length ? Math.round((pool.filter((e) => e.region === name).length / pool.length) * 100) : 0;
    return [name, share, y, w, fill] as const;
  });
  const choose = (i: number) => toggle("region", REGIONS[i]);
  return (
    <>
      <Panel x={288} y={458} w={407} h={205} r={18} />
      <Title x={304} y={477} w={187}>Engagements by Region</Title>
      <Move at={300}><Image src="/images/dashboard/india-map.png" alt="Map of India showing engagement locations" width={200} height={170} unoptimized loading="eager" className="absolute max-w-none drop-shadow-[0_6px_8px_rgba(30,64,160,.3)]" style={{ left: 300, top: 490 }} /></Move>
      <RegionChart x={X(511) + 45} y={512} width={X(634) - X(511) - 45} data={rows.map(([name, share, , , fill]) => ({ name, share, fill }))} selected={filter.region} onSelect={choose} />
      {rows.map(([name, pct, y, w], i) => (
        <div key={name} className="cursor-pointer" onClick={() => choose(i)}>
          <Move at={511}><T x={511} y={y} s={13.5} w={w} b={filter.region === name ? 800 : 500}>{name}</T></Move>
          <Move at={660}><Value x={649} y={y} s={14} b={500}>{`${pct}%`}</Value></Move>
          <Move at={511}><button type="button" aria-pressed={filter.region === name} aria-label={`Filter by ${name}`} className="absolute cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-[#0b5cf5]" style={{ left: 508, top: y - 11, width: 46, height: 22 }} /></Move>
        </div>
      ))}
    </>
  );
}

/* ---------- Risk heatmap ---------- */

export function Heatmap() {
  const { k: sx, X } = useStretch();
  const tone = { h: "#f9766e", m: "#fbd66b", o: "#f9c55c", l: "#7fdc8b", p: "#a6e6ae" };
  const { filter, toggle } = useFilters();
  const rows = select(filter, "name").slice(0, 5);
  // Keep a chosen engagement in view even if it is not among the first five.
  const chosen = ENGAGEMENTS.find((e) => e.name === filter.name);
  if (chosen && !rows.includes(chosen)) rows.splice(Math.min(rows.length, 4), 1, chosen);
  const dim = (e: Engagement) => Boolean(filter.name && e.name !== filter.name);
  const levels = { h: "High", m: "Medium", o: "Medium", l: "Low", p: "Low" };
  const risks = ["Delivery", "Cost", "Security", "Quality", "Resource"];
  const data = rows.flatMap((e, row) =>
    [...e.risks].map((c, col) => ({
      col, row, engagement: e.name, risk: risks[col], level: levels[c as keyof typeof levels], fill: tone[c as keyof typeof tone], dim: dim(e),
    })),
  );
  return (
    <>
      <Panel x={712} y={458} w={453} h={205} r={18} />
      <Title x={727} y={477} w={283}>Risk Heatmap (Engagement × Risk)</Title>
      {([["Delivery", 836, 39], ["Cost", 893, 21], ["Security", 933, 39], ["Quality", 983, 35], ["Resource", 1028, 43]] as const).map(
        ([h, x, w]) => <Move key={h} at={x + w / 2}><T x={x} y={509} s={11} w={w}>{h}</T></Move>,
      )}
      <RiskChart x={X(831.75)} y={521.5} width={242.5 * sx} cell={44 * sx} data={data} onSelect={(name) => toggle("name", name)} />
      {!rows.length && <Empty x={X(953)} y={560} />}
      {rows.map((e, r) => (
        <div key={e.name} className={`cursor-pointer ${dim(e) ? "opacity-40" : ""}`} onClick={() => toggle("name", e.name)}>
          <Move at={728}><T x={728} y={[535, 560, 585, 610, 635][r]} s={12.5} b={500}>{e.name}</T></Move>
        </div>
      ))}
      <Move at={1150}>
      {([["High", 555, "#f4433c", 23], ["Medium", 581, "#fbc93d", 42], ["Low", 607, "#5fd375", 22]] as const).map(
        ([l, y, c, w]) => (
          <div key={l}>
            <Dot x={1096} y={y} r={6} c={c} />
            <T x={1107} y={y} s={12} w={w} b={500}>{l}</T>
          </div>
        ),
      )}
      </Move>
    </>
  );
}

/* ---------- Budget burn ---------- */

export function Burn() {
  const { X } = useStretch();
  const [focus, setFocus] = useState("");
  // [month, x of spend bar]
  const months = [["Aug", 1261], ["Sep", 1321], ["Oct", 1382], ["Nov", 1443], ["Dec", 1504]] as const;
  const { filter } = useFilters();
  const list = select(filter);
  const spent = sum(list, (e) => e.spend) / sum(ENGAGEMENTS, (e) => e.spend);
  const agreed = sum(list, (e) => e.agreed) / sum(ENGAGEMENTS, (e) => e.agreed);
  // The axis follows the size of the selection, so small ones stay readable.
  const max = 1.6 * (Math.max(spent, agreed) || 1);
  const crore = (v: number) => (max < 0.4 ? `₹${Math.round(v * 100)} L` : `₹${Number(v.toFixed(2))} Cr`);
  const data = ([["Aug", 0.63, 0.77, 0.81], ["Sep", 0.79, 1.12, 0.95], ["Oct", 0.9, 1.02, 1.09], ["Nov", 1.03, 1.17, 1.25], ["Dec", 1.18, 1.32, 1.42]] as const).map(
    ([month, s, p, f]) => ({ month, Spend: +(s * spent).toFixed(3), Plan: +(p * agreed).toFixed(3), Forecast: +(f * agreed).toFixed(3) }),
  );
  const peak = data[data.length - 1].Forecast;
  const legend = (key: string) => ({ onMouseEnter: () => setFocus(key), onMouseLeave: () => setFocus("") });
  return (
    <>
      <Panel x={1182} y={458} w={474} h={205} r={18} />
      <Title x={1198} y={477} w={193}>Budget Burn vs. Forecast</Title>
      <Move at={1202}>
      {[517, 547, 576, 604, 631].map((y, i) => (
        <div key={y} className="absolute whitespace-nowrap text-right text-xs font-medium" style={{ left: 1182, top: y - 8, width: 60, lineHeight: "16px" }}>
          {i === 4 ? "₹0" : crore((max * (4 - i)) / 4)}
        </div>
      ))}
      </Move>
      <Box x={X(1252)} y={514} w={X(1553) - X(1252)} h={118} style={{ border: "solid #9fb0d6", borderWidth: "0 0 1px 1px" }} />
      <BurnChart x={X(1251)} y={517} width={X(1555) - X(1251)} height={114} focus={focus} data={data} max={max} />
      {!list.length && <Empty x={X(1400)} y={565} />}
      <Move at={1525}>
      <Draw><path d="M1518 511 L1525 521 L1532 511Z" fill="#fff" /></Draw>
      <Box x={1483} y={489} w={74} h={25} r={10} bg="#fff" style={{ boxShadow: "0 3px 12px rgba(52,96,200,.25)" }} />
      <div className="absolute flex items-center justify-center whitespace-nowrap text-[13px] font-bold text-[#6d1fd0]" style={{ left: 1483, top: 489, width: 74, height: 25 }}>{crore(peak)}</div>
      </Move>
      {months.map(([m, x]) => <Move key={m} at={x + 19}><T x={x + 8} y={646} s={12.5} w={22} b={500}>{m}</T></Move>)}
      <Move at={1645}>
      <div className="cursor-pointer" {...legend("Spend")}>
      <Box x={1576} y={533} w={15} h={15} r={3} bg={BLUE} style={{ boxShadow: LIFT }} />
      <T x={1598} y={540} s={12} w={34} b={500}>Spend</T>
      </div>
      <div className="cursor-pointer" {...legend("Plan")}>
      <Box x={1576} y={561} w={15} h={15} r={3} bg="#bcd5fa" style={{ boxShadow: LIFT }} />
      <T x={1598} y={569} s={12} w={23} b={500}>Plan</T>
      </div>
      <div className="cursor-pointer" {...legend("Forecast")}>
      <Draw>
        <path d="M1575 597H1592" stroke="#7c22d8" strokeWidth="2" />
        <circle cx="1584" cy="597" r="4" fill="#fff" stroke="#7c22d8" strokeWidth="2.2" />
      </Draw>
      <T x={1598} y={597} s={12} w={45} b={500}>Forecast</T>
      </div>
      </Move>
    </>
  );
}

/* ---------- Top engagements table ---------- */

export function Engagements() {
  const { k: sx, X } = useStretch();
  const { filter, toggle } = useFilters();
  const pool = select(filter, "name");
  const rows = pool.slice(0, 5);
  const chosen = ENGAGEMENTS.find((e) => e.name === filter.name);
  if (chosen && !rows.includes(chosen)) rows.splice(Math.min(rows.length, 4), 1, chosen);
  return (
    <>
      <Panel x={288} y={679} w={695} h={228} r={18} />
      <Move at={317}>
      <Ic i={Layers} x={317} y={698} s={25} c={BLUE} sw={2.6} />
      <T x={344} y={697} s={17} w={383} b={700}>Top Engagements – Budget, Burn &amp; Forecast Margin</T>
      <Value x={734} y={697} s={16} b={500}>{`(${pool.length} ${pool.length === 1 ? "Engagement" : "Engagements"})`}</Value>
      </Move>
      <Box x={X(300)} y={715} w={671 * sx} h={28} r={6} bg="#e8eefc" style={{ boxShadow: LIFT }} />
      {([["Engagement", 310, 68, 310], ["Spend (₹)", 452, 53, 478], ["Agreed (₹)", 542, 57, 570], ["Budget Burn", 631, 69, 628], ["Forecast Margin", 857, 86, 955]] as const).map(
        ([h, x, w, at = x]) => <Move key={h} at={at}><T x={x} y={729} s={12} w={w}>{h}</T></Move>,
      )}
      <Move at={955}><Ic i={Info} x={955} y={728} s={15} /></Move>
      {!rows.length && <Empty x={X(635)} y={808} />}
      {rows.map((e, i) => {
        const y = 758 + i * 30;
        const burn = Math.round((e.spend / e.agreed) * 100);
        const over = burn > 100;
        const badge = over ? "Over budget" : burn >= 80 ? "Near limit" : "";
        const bar = over ? "#f4332f" : burn >= 90 ? AMBER : burn >= 80 ? BLUE : "#0a7cf0";
        return (
          <div key={e.name} className={`cursor-pointer ${filter.name && filter.name !== e.name ? "opacity-40" : ""}`} onClick={() => toggle("name", e.name)}>
            <button type="button" aria-pressed={filter.name === e.name} aria-label={`Filter by ${e.name}`} className="absolute cursor-pointer rounded-md hover:bg-[#0b5cf5]/10" style={{ left: X(300), top: y - 14, width: 671 * sx, height: 28, background: filter.name === e.name ? "rgba(11,92,245,.1)" : undefined }} />
            {i < rows.length - 1 && <Box x={X(300)} y={y + 14} w={671 * sx} h={1} bg="#dbe4f8" />}
            <Move at={310}><T x={309} y={y} s={13.5} b={700}>{e.name}</T></Move>
            <Move at={478}><T x={446} y={y} s={13.5} b={500}>{rupees(e.spend)}</T></Move>
            <Move at={570}><T x={539} y={y} s={13.5} b={500}>{rupees(e.agreed)}</T></Move>
            <Box x={X(628)} y={y - 5} w={104 * sx} h={10} r={5} bg="#d3e0fb" />
            <div className="grow-x absolute left-0 top-0 transition hover:brightness-125" style={{ transformOrigin: `${X(628)}px 0`, animationDelay: `${i * 100}ms` }} title={`${e.name}: ${burn}% of budget used`}>
              <Box x={X(628)} y={y - 5} w={sx * Math.min(104, burn * 1.02)} h={10} r={5} bg={bar} style={{ boxShadow: LIFT }} />
            </div>
            <Move at={732}>
              <Value x={738} y={y} s={13.5} b={700}>{`${burn}%`}</Value>
              {badge && (
                <Pill x={burn >= 100 ? 780 : 778} y={y - 10} w={over ? 72 : 58} bg={over ? "#fdd9d9" : "#fdebb8"} c={over ? "#b81d24" : "#7a5200"} s={11}>
                  {badge}
                </Pill>
              )}
            </Move>
            <Move at={955}>
              {e.margin === null ? (
                <T x={881} y={y} s={13.5} w={80} b={700} c={BLUE}>Add estimate</T>
              ) : e.margin < 0 ? (
                <>
                  <Ic i={TriangleAlert} x={874} y={y - 1} s={17} c={RED} sw={2.4} />
                  <T x={887} y={y} s={13.5} w={80} b={700} c={RED}>{`Loss (–${Math.abs(e.margin)}%)`}</T>
                </>
              ) : (
                <T x={915} y={y} s={13.5} w={39} b={700} c={GREEN}>{`${e.margin.toFixed(1)}%`}</T>
              )}
            </Move>
          </div>
        );
      })}
    </>
  );
}

/* ---------- Renewals ---------- */

export function Renewals() {
  const { k: sx, X } = useStretch();
  // [client, width, contract, width, end date, days]
  const rows = [
    ["Indus Group", 75, "Managed Services (FY26)", 139, "28 Nov 2026", 16],
    ["Bharat Tech", 74, "Platform Support", 99, "03 Dec 2026", 21],
    ["Urban Retail", 80, "Operations & Support", 124, "15 Dec 2026", 33],
    ["HealthFirst", 71, "Implementation & Support", 152, "20 Jan 2027", 61],
  ] as const;
  const { filter, toggle } = useFilters();
  const names = new Set(select(filter, "name").map((e) => e.name));
  const due = rows.filter(([client]) => names.has(client) || client === filter.name);
  return (
    <>
      <Panel x={1001} y={679} w={655} h={228} r={18} />
      <Move at={1032}>
      <Ic i={Calendar} x={1032} y={697} s={24} c={BLUE} sw={2.6} />
      <T x={1062} y={697} s={17} w={113} b={700}>Renewals Due</T>
      <T x={1181} y={697} s={16} w={114} b={500}>(Next 90 Days)</T>
      </Move>
      <Move at={1647}>
      <T x={1575} y={698} s={13} w={46} b={700} c={BLUE}>View All</T>
      <Ic i={ArrowRight} x={1638} y={698} s={17} c={BLUE} sw={2.6} />
      </Move>
      <Box x={X(1012)} y={715} w={635 * sx} h={27} r={6} bg="#e8eefc" style={{ boxShadow: LIFT }} />
      {([["Client", 1022, 31], ["Contract", 1147, 46], ["End Date", 1319, 50], ["Days Remaining", 1420, 90]] as const).map(
        ([h, x, w]) => <Move key={h} at={x}><T x={x} y={728} s={12} w={w}>{h}</T></Move>,
      )}
      {!due.length && <Empty x={X(1328)} y={808} />}
      {due.map(([client, cw, contract, kw, end, days], i) => {
        const y = 758 + i * 32;
        const soon = days < 60;
        return (
          <div key={client} className={`cursor-pointer ${filter.name && filter.name !== client ? "opacity-40" : ""}`} onClick={() => toggle("name", client)}>
            <Box x={X(1012)} y={y + 15} w={635 * sx} h={1} bg="#dbe4f8" />
            <Move at={1022}><T x={1021} y={y} s={13.5} w={cw} b={700}>{client}</T></Move>
            <Move at={1147}><T x={1147} y={y - 1} s={13} w={kw} b={500}>{contract}</T></Move>
            <Move at={1319}><T x={1320} y={y - 1} s={13} w={72} b={500}>{end}</T></Move>
            <Move at={1420}>
            {soon ? (
              <Pill x={1415} y={y - 11} w={86} h={22} bg="#fde7ad" c="#6b4400" s={11.5}>
                <Calendar size={13} color="#d97706" strokeWidth={2.4} />
                Due soon
              </Pill>
            ) : (
              <Ic i={Clock3} x={1436} y={y} s={16} />
            )}
            <T x={soon ? 1513 : 1450} y={y} s={13} w={soon ? 44 : 46} b={500}>{`${days} days`}</T>
            </Move>
            <Move at={1642}>
            <button type="button" className="absolute cursor-pointer rounded-full border-[1.5px] border-[#8fb4fa] bg-white text-[13px] font-bold text-[#0b5cf5] shadow-[0_3px_8px_rgba(30,64,160,.24)] hover:bg-[#0b5cf5] hover:text-white" style={{ left: 1580, top: y - 12, width: 62, height: 23 }}>
              Open
            </button>
            </Move>
          </div>
        );
      })}
    </>
  );
}
