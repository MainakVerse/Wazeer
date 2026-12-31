import {
  ArrowRight, ArrowRightLeft, ArrowUp, Cog, BookOpen, Box as Cube, Calendar, Check, ChevronDown,
  ChevronRight, CircleCheck, CodeXml, Ellipsis, FileText, Flag, House, Info, Layers, LoaderCircle, MessageCircle,
  MessageSquare, Mic, Plus, RefreshCw, Settings, Share, Share2, ShieldCheck, Sparkle, Sparkles, SquareArrowRightExit,
  SquareCheck, Star, TriangleAlert, UserRound, UsersRound, Zap,
} from "lucide-react";
import { Bars, HexTrend, JiraDiamond, Nodes } from "./icons";
import { BLUE, Box, Brand, Card, Ic, INK, Mark, T } from "./primitives";

const SUB = "#26336b";

/** A full-panel layer, so its contents animate together without moving off their coordinates. */
function A({ a, d = 0, o, children }: { a: string; d?: number; o?: string; children: React.ReactNode }) {
  return <div className={`absolute inset-0 ${a}`} style={{ animationDelay: `${d}s`, transformOrigin: o }}>{children}</div>;
}

function Sidebar({ w, children }: { w: number; children: React.ReactNode }) {
  return (
    <>
      <Box x={0} y={0} w={w} h={1200} bg="rgba(214,227,252,.55)" style={{ borderRadius: "72px 0 0 72px" }} />
      {children}
    </>
  );
}

function Pill({ x, y, w, h, bg, c, s, tw, icon, label }: {
  x: number; y: number; w: number; h: number; bg: string; c: string; s: number; tw: number;
  icon?: typeof Check; label: string;
}) {
  const iw = icon ? s + 8 : 0;
  const left = (w - tw - iw) / 2;
  return (
    <Box x={x} y={y} w={w} h={h} r={h / 2.6} bg={bg}>
      {icon && <Ic i={icon} x={left + s / 2} y={h / 2} s={s} c={c} sw={3} />}
      <T x={left + iw} y={h / 2} s={s} w={tw} b={700} c={c}>{label}</T>
    </Box>
  );
}

/* ---------------------------------------------------------- Integrations */

const TOOLS = [
  { b: "github", x: 437, y: 545, w: 495, ix: 495, tx: 545, t: "GitHub", tw: 78, d: "Code • PRs • Releases", dw: 176, px: 743 },
  { b: "jira", x: 440, y: 695, w: 500, ix: 495, tx: 545, t: "Jira", tw: 42, d: "Issues • Sprints • Backlog", dw: 199, px: 755 },
  { b: "slack", x: 443, y: 838, w: 505, ix: 500, tx: 550, t: "Slack", tw: 61, d: "Team Updates • Alerts", dw: 187, px: 764 },
  { b: "drive", x: 1350, y: 550, w: 483, ix: 1411, tx: 1459, t: "Google Drive", tw: 140, d: "Docs • Files • Assets", dw: 162, px: 1646 },
  { b: "notion", x: 1357, y: 700, w: 481, ix: 1418, tx: 1467, t: "Notion", tw: 73, d: "Docs • Specs • Wiki", dw: 157, px: 1653 },
  { b: "figma", x: 1363, y: 845, w: 481, ix: 1423, tx: 1473, t: "Figma", tw: 67, d: "Designs • Prototypes", dw: 167, px: 1662 },
] as const;

const NODES = [[935, 602], [944, 751], [951, 895], [1344, 605], [1350, 753], [1356, 897]];
const WIRES = [
  "M935 602 C1005 605 965 715 1022 718",
  "M944 751 L1020 751",
  "M951 895 C1010 893 975 790 1022 783",
  "M1344 605 C1280 610 1320 715 1255 723",
  "M1350 753 L1255 753",
  "M1356 897 C1290 893 1320 795 1255 783",
];

export function Integrations() {
  const nav = [
    { i: MessageCircle, y: 203, x: 124, w: 88, t: "AI Chat" },
    { i: Layers, y: 300, x: 126, w: 101, t: "Projects" },
    { i: SquareCheck, y: 397, x: 128, w: 147, t: "Deliverables" },
    { i: Nodes, y: 490, x: 132, w: 143, t: "Integrations" },
    { i: BookOpen, y: 583, x: 135, w: 135, t: "Knowledge" },
    { i: Cog, y: 673, x: 137, w: 154, t: "Automations" },
    { i: UsersRound, y: 761, x: 141, w: 67, t: "Team" },
    { i: Bars, y: 851, x: 143, w: 97, t: "Reports" },
  ];
  const tabs = [
    ["Overview", 440, 113], ["Integrations", 608, 142], ["Tasks", 805, 67], ["Sprints", 925, 84],
    ["Deliverables", 1063, 143], ["Team", 1261, 65], ["Activity", 1382, 89],
  ] as const;
  const feats = [
    { i: Zap, ix: 493, x: 541, y: 1068, t: "Unified Delivery", tw: 158, d: "Code, plan, design and deliver", dw: 245 },
    { i: RefreshCw, ix: 879, x: 924, y: 1070, t: "Real-time Sync", tw: 145, d: "Changes across all tools", dw: 190 },
    { i: ShieldCheck, ix: 1208, x: 1253, y: 1071, t: "Secure & Governed", tw: 183, d: "Role-based, auditable access", dw: 226 },
    { i: Bars, ix: 1581, x: 1628, y: 1071, t: "Greater Visibility", tw: 156, d: "One project, full context", dw: 185 },
  ];
  return (
    <>
      <Sidebar w={374}>
        <Mark x={29} y={61} w={68} />
        <T x={105} y={83} s={36} w={127} b={700}>Wazeer</T>
        <Ic i={SquareArrowRightExit} x={313} y={80} s={34} />
        <Box x={17} y={258} w={334} h={85} r={20} bg="#bcd4ff" />
        {nav.map((n) => {
          const on = n.t === "Projects";
          return (
            <div key={n.t}>
              <Ic i={n.i} x={n.x - 51} y={n.y - 2} s={45} c={on ? BLUE : INK} />
              <T x={n.x} y={n.y} s={28} w={n.w} c={on ? BLUE : INK}>{n.t}</T>
            </div>
          );
        })}
        <Box x={51} y={1053} w={70} h={70} r={35} bg="linear-gradient(135deg,#5b2be8,#7b22d8)" />
        <T x={64} y={1089} s={26} w={43} b={700} c="#fff">MC</T>
        <T x={142} y={1075} s={25} w={112} b={700}>Mainak C.</T>
        <T x={143} y={1106} s={20} w={98} b={500} c={SUB}>Workspace</T>
        <Ic i={ChevronDown} x={321} y={1090} s={34} />
      </Sidebar>

      <T x={429} y={69} s={27} w={93}>Projects</T>
      <Ic i={ChevronRight} x={548} y={70} s={30} />
      <T x={574} y={69} s={27} w={176}>Vizior Platform</T>
      <Box x={429} y={120} w={105} h={112} r={26} bg="#bfd6ff" />
      <Ic i={HexTrend} x={481} y={176} s={62} c={BLUE} />
      <T x={562} y={155} s={49} w={334} b={700}>Vizior Platform</T>
      <T x={567} y={206} s={29} w={546} b={500} c={SUB}>AI-powered delivery and operations platform</T>

      {[[1341, Star, 1377], [1428, Share2, 1462], [1513, Ellipsis, 1547]].map(([x, icon, cx]) => (
        <div key={x as number}>
          <Card x={x as number} y={129} w={70} h={75} r={18} />
          <Ic i={icon as typeof Star} x={cx as number} y={166} s={36} />
        </div>
      ))}
      <Box x={1603} y={124} w={229} h={80} r={18} bg={BLUE} style={{ boxShadow: "0 10px 24px rgba(10,85,245,.35)" }} />
      <Ic i={Sparkle} x={1647} y={164} s={34} c="#fff" />
      <T x={1675} y={164} s={27} w={125} c="#fff">Run with AI</T>

      <Card x={429} y={267} w={1406} h={111} />
      <Box x={444} y={287} w={68} h={70} r={18} bg="#e3ecfd" />
      <Ic i={UserRound} x={478} y={322} s={50} />
      <T x={529} y={302} s={21} w={57}>Owner</T>
      <T x={529} y={338} s={26} w={195} b={700}>Mainak Chaudhuri</T>
      <Box x={798} y={287} w={68} h={70} r={18} bg="#c4ead6" />
      <Ic i={CircleCheck} x={832} y={323} s={48} c="#08702f" sw={2.4} />
      <T x={884} y={303} s={21} w={58}>Status</T>
      <T x={886} y={339} s={26} w={131} b={700}>In Progress</T>
      <Box x={1098} y={286} w={68} h={72} r={18} bg="#d3e2fd" />
      <Ic i={Flag} x={1133} y={322} s={44} c="#10257c" />
      <T x={1184} y={302} s={21} w={82}>Next Step</T>
      <T x={1185} y={339} s={26} w={198} b={700}>Complete Sprint 3</T>
      {[765, 1064, 1426].map((x) => <Box key={x} x={x} y={292} w={2} h={62} bg="#dbe4f8" />)}
      <T x={1463} y={300} s={22} w={81}>Progress</T>
      <Box x={1463} y={328} w={276} h={20} r={10} bg="#cbd8f3" />
      <A a="a-grow-x" d={0.3} o="1463px 338px">
        <Box x={1463} y={328} w={195} h={20} r={10} bg={BLUE} />
      </A>
      <T x={1762} y={336} s={26} w={48} b={700}>72%</T>

      {tabs.map(([t, x, w]) => (
        <T key={t} x={x} y={t === "Integrations" ? 444 : 446} s={28} w={w} c={t === "Integrations" ? BLUE : SUB}>{t}</T>
      ))}
      <Box x={434} y={486} w={1398} h={2} bg="#d5dff6" />
      <Box x={586} y={476} w={191} h={10} r={5} bg={BLUE} />

      <A a="a-pulse" o="1148px 830px">
        <Box x={996} y={680} w={305} h={300} r={150} bg="rgba(165,192,245,.28)" />
      </A>
      <svg className="absolute left-0 top-0" width={1880} height={1200} fill="none" stroke={BLUE} strokeWidth={4}>
        {WIRES.map((d, i) => <path key={d} d={d} pathLength={1} className="a-draw" style={{ animationDelay: `${0.4 + i * 0.25}s` }} />)}
      </svg>
      <svg className="wire-layer absolute left-0 top-0" width={1880} height={1200} fill="none" strokeWidth={4}>
        {WIRES.map((d) => <path key={d} d={d} stroke="#8fc0ff" strokeDasharray="14 90" className="wire-flow" />)}
      </svg>
      <svg className="absolute left-0 top-0" width={1880} height={1200} stroke={BLUE}>
        {NODES.map(([x, y]) => <circle key={x + y} cx={x} cy={y} r={8.5} fill="#fff" strokeWidth={6} />)}
      </svg>
      {TOOLS.map((c, i) => {
        const mid = c.y + 56;
        return (
          <A key={c.b} a="a-pop" d={0.2 + i * 0.25} o={`${c.x + c.w / 2}px ${mid}px`}>
            <Card x={c.x} y={c.y} w={c.w} h={112} r={30} />
            {c.b === "jira" ? (
              <Ic i={JiraDiamond} x={c.ix} y={mid + 1} s={62} c="#1868db" />
            ) : (
              <Brand name={c.b} x={c.ix} y={mid + 1} s={c.b === "drive" ? 60 : 58} />
            )}
            <T x={c.tx} y={mid - 17} s={26} w={c.tw} b={700}>{c.t}</T>
            <T x={c.tx + 2} y={mid + 18} s={19} w={c.dw} c={SUB}>{c.d}</T>
            <A a="a-pop" d={1.6 + i * 0.3} o={`${c.px + 62}px ${mid + 4}px`}>
              <Pill x={c.px} y={mid - 16} w={124} h={40} bg="#c6ecd6" c="#0b6b34" s={18} tw={83} icon={Check} label="Connected" />
            </A>
            <Ic i={Ellipsis} x={c.px + 153} y={mid + 1} s={32} sw={3} fill={INK} />
          </A>
        );
      })}
      <Box x={1020} y={627} w={232} h={278} r={50} bg="linear-gradient(160deg,#fbfdff,#e6efff)"
        style={{ boxShadow: "0 0 24px 6px rgba(140,185,255,.65), inset 0 0 0 4px #fff" }} />
      <Mark x={1081} y={668} w={106} />
      <T x={1072} y={768} s={37} w={124} b={700}>Wazeer</T>
      <T x={1102} y={817} s={25} w={71} b={700} c={SUB}>Project</T>
      <T x={1055} y={852} s={27} w={168} b={700}>Vizior Platform</T>

      <Card x={430} y={1015} w={1420} h={137} r={28} />
      {[818, 1149, 1519].map((x) => <Box key={x} x={x} y={1054} w={2} h={62} bg="#d5dff6" />)}
      {feats.map((f) => (
        <div key={f.t}>
          <Ic i={f.i} x={f.ix} y={1083} s={50} c={BLUE} />
          <T x={f.x} y={f.y} s={23} w={f.tw} b={700}>{f.t}</T>
          <T x={f.x + 1} y={f.y + 32} s={19} w={f.dw} b={500} c={SUB}>{f.d}</T>
        </div>
      ))}
    </>
  );
}

/* ------------------------------------------------------------- Dashboard */

export function Dashboard() {
  const stats = [
    { x: 230, y: 190, w: 392, i: Layers, ix: 303, iy: 261, c: BLUE, halo: "#d5e6ff", t: "Active Projects", tx: 375, ty: 234, tw: 174, n: "12", nw: 66, px: 506, pw: 88, pbg: "#bfeed3", pc: "#0b7a3b", p: "+2", ptw: 26, up: true },
    { x: 653, y: 195, w: 374, i: CircleCheck, ix: 726, iy: 265, c: "#0c9d55", halo: "#d3f1e1", t: "On Track", tx: 798, ty: 238, tw: 106, n: "9", nw: 38, px: 911, pw: 89, pbg: "#bfeed3", pc: "#075e2f", p: "75%", ptw: 56 },
    { x: 1058, y: 198, w: 368, i: TriangleAlert, ix: 1130, iy: 268, c: "#ee8a00", halo: "#ffe4bd", t: "At Risk", tx: 1204, ty: 243, tw: 82, n: "2", nw: 38, px: 1312, pw: 85, pbg: "#ffd3d6", pc: "#b3141f", p: "17%", ptw: 53 },
    { x: 1457, y: 204, w: 376, i: Flag, ix: 1531, iy: 273, c: "#4a3be0", halo: "#dcd6fb", t: "Completed", tx: 1600, ty: 247, tw: 126, n: "1", nw: 26, px: 1724, pw: 80, pbg: "#dad2fb", pc: "#190f7a", p: "8%", ptw: 42 },
  ];
  const rows = [
    { y: 961, t: "AI Integration – Phase 1", w: 305, st: "Completed", i: CircleCheck, bg: "#bfeed3", c: "#08693a", pw: 226, tw: 140, d: "Today", dx: 1101, dw: 72 },
    { y: 1033, t: "Delivery OS – MVP Build", w: 319, st: "In Progress", i: LoaderCircle, bg: "#c9e0ff", c: "#0a3fb8", pw: 227, tw: 142, d: "Dec 28", dx: 1092, dw: 84 },
    { y: 1105, t: "Ops Automation Setup", w: 307, st: "At Risk", i: TriangleAlert, bg: "#ffd3d6", c: "#b3141f", pw: 178, tw: 90, d: "Dec 30", dx: 1090, dw: 85 },
  ];
  const legend = [
    ["Done", "56%", "#10a957", 550, 63], ["In Progress", "25%", "#1488f5", 608, 133],
    ["To Do", "11%", "#fbb517", 665, 70], ["Blocked", "8%", "#f4484f", 724, 95],
  ] as const;
  const line = "M359 698 C420 692 460 685 510 668 C570 645 600 652 650 650 C710 640 730 608 790 604 C830 600 850 608 890 600 C960 584 975 562 1065 549";
  return (
    <>
      <Sidebar w={188}>
        <Mark x={64} y={76} w={82} tone="ink" />
        <Box x={47} y={200} w={114} h={91} r={22} bg="linear-gradient(135deg,#3d9bff,#2b86f7)" />
        <Ic i={House} x={103} y={246} s={58} c="#fff" />
        {[[Layers, 360], [SquareCheck, 475], [UsersRound, 587], [Bars, 699], [Sparkles, 810], [Settings, 922]].map(([i, y]) => (
          <Ic key={y as number} i={i as typeof Layers} x={101} y={y as number} s={58} />
        ))}
      </Sidebar>

      <T x={276} y={74} s={43} w={340} b={700}>Good Morning,</T>
      <T x={633} y={74} s={43} w={176} b={700} c="#0b2cae">Mainak</T>
      <T x={275} y={128} s={31} w={649} b={500}>Here’s your delivery snapshot for this week.</T>
      <Card x={1544} y={58} w={274} h={76} r={22} />
      <Ic i={Calendar} x={1590} y={96} s={38} />
      <T x={1622} y={97} s={28} w={129}>This Week</T>
      <Ic i={ChevronDown} x={1781} y={97} s={32} />

      {stats.map((s, i) => (
        <A key={s.t} a="a-pop" d={i * 0.15} o={`${s.x + s.w / 2}px ${s.y + 78}px`}>
          <Card x={s.x} y={s.y} w={s.w} h={157} r={28} />
          <Box x={s.ix - 44} y={s.iy - 41} w={88} h={82} r={41} bg={s.halo} />
          <Ic i={s.i} x={s.ix} y={s.iy} s={60} c={s.c} sw={2.4} />
          <T x={s.tx} y={s.ty} s={26} w={s.tw}>{s.t}</T>
          <T x={s.tx} y={s.ty + 57} s={55} w={s.nw} b={700}>{s.n}</T>
          <Pill x={s.px} y={s.ty + 41} w={s.pw} h={46} bg={s.pbg} c={s.pc} s={25} tw={s.ptw} icon={s.up ? ArrowUp : undefined} label={s.p} />
        </A>
      ))}

      <Card x={228} y={384} w={886} h={421} r={34} />
      <T x={271} y={436} s={36} w={308} b={700}>Delivery Progress</T>
      <Ic i={Info} x={612} y={437} s={36} />
      {[["100%", 268, 520, 71], ["75%", 279, 573, 58], ["50%", 275, 625, 60], ["25%", 274, 680, 60], ["0%", 290, 733, 44]].map(([t, x, y, w]) => (
        <T key={t} x={x as number} y={y as number} s={24} w={w as number} c={SUB}>{t as string}</T>
      ))}
      <Box x={358} y={505} w={2} h={237} bg="#dbe4f8" />
      {/* The box keeps the wipe's percentages relative to the chart, not the whole panel. */}
      <div className="a-wipe absolute" style={{ left: 354, top: 530, width: 724, height: 220 }}>
        <svg className="a-wave absolute" style={{ left: -354, top: -530, transformOrigin: "0 743px" }} width={1880} height={1200} fill="none">
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#3d9bff" stopOpacity=".85" />
              <stop offset="1" stopColor="#3d9bff" stopOpacity=".15" />
            </linearGradient>
          </defs>
          <path d={`${line} L1068 744 L359 741 Z`} fill="url(#area)" />
          <path d={line} stroke={BLUE} strokeWidth={9} strokeLinecap="round" />
          <circle cx={1065} cy={549} r={11} fill="#fff" stroke={BLUE} strokeWidth={8} />
        </svg>
      </div>
      <T x={394} y={531} s={55} w={128} b={700} c={BLUE}>72%</T>
      <Pill x={547} y={512} w={122} h={45} bg="#c9f0da" c="#0b7a3b" s={23} tw={61} icon={ArrowUp} label="+8 pp" />
      {[["Mon", 358, 51], ["Tue", 473, 42], ["Wed", 577, 53], ["Thu", 695, 43], ["Fri", 811, 29], ["Sat", 917, 37], ["Sun", 1021, 44]].map(([t, x, w]) => (
        <T key={t} x={x as number} y={772} s={23} w={w as number} c={SUB}>{t as string}</T>
      ))}

      <Card x={1147} y={399} w={693} h={411} r={34} />
      <T x={1181} y={451} s={36} w={255} b={700}>Work by Status</T>
      <svg className="absolute" style={{ left: 1189, top: 509 }} width={276} height={276} viewBox="-138 -138 276 276">
        <g fill="none" strokeWidth={49} transform="rotate(-90)">
          {[["#10a957", 0, 58.5], ["#1488f5", 58.5, 22.5], ["#fbb517", 81, 11], ["#f4484f", 92, 8]].map(([c, from, len]) => (
            <circle key={c} r={112} pathLength={100} stroke={c as string} strokeDasharray={`${len} 100`} strokeDashoffset={-from} className="a-arc" style={{ animationDelay: `${(from as number) / 70}s` }} />
          ))}
        </g>
      </svg>
      <T x={1295} y={632} s={50} w={66} b={700}>36</T>
      <T x={1292} y={674} s={25} w={72}>Tasks</T>
      {legend.map(([t, p, c, y, w]) => (
        <div key={t}>
          <Box x={1505} y={y - 16} w={31} h={31} r={16} bg={c} />
          <T x={1553} y={y + 1} s={26} w={w}>{t}</T>
          <T x={p === "8%" ? 1757 : 1736} y={y + 3} s={27} w={p === "8%" ? 42 : 62} b={700}>{p}</T>
        </div>
      ))}

      <Card x={224} y={832} w={994} h={327} r={32} />
      <Ic i={FileText} x={280} y={877} s={38} sw={2.4} />
      <T x={310} y={879} s={33} w={326} b={700}>Recent Deliverables</T>
      <T x={1044} y={882} s={27} w={100} b={700} c={BLUE}>View All</T>
      <Ic i={ArrowRight} x={1169} y={882} s={34} c={BLUE} sw={2.8} />
      {[916, 995, 1069].map((y) => <Box key={y} x={265} y={y} w={914} h={2} bg="#d5dff6" />)}
      {rows.map((r, i) => (
        <A key={r.t} a="a-slide" d={0.8 + i * 0.3}>
          <Ic i={Cube} x={289} y={r.y - 1} s={40} />
          <T x={346} y={r.y} s={28} w={r.w}>{r.t}</T>
          <Pill x={783} y={r.y - 22} w={r.pw} h={46} bg={r.bg} c={r.c} s={27} tw={r.tw} icon={r.i} label={r.st} />
          {r.st === "Completed" && (
            <>
              <Box x={798} y={r.y - 16} w={34} h={34} r={17} bg="#0c9d55" />
              <Ic i={Check} x={815} y={r.y + 1} s={24} c="#fff" sw={4} />
            </>
          )}
          <T x={r.dx} y={r.y + 2} s={26} w={r.dw} b={500} c={SUB}>{r.d}</T>
        </A>
      ))}

      <Card x={1254} y={838} w={587} h={321} r={32} />
      <Ic i={Zap} x={1310} y={883} s={42} sw={2.4} />
      <T x={1346} y={884} s={33} w={129} b={700}>Next Up</T>
      {[994, 1065].map((y) => <Box key={y} x={1305} y={y} w={495} h={2} bg="#d5dff6" />)}
      <A a="a-pop" d={2} o="1332px 960px">
        <Box x={1306} y={936} w={52} h={47} r={12} bg={BLUE} />
        <Ic i={Check} x={1332} y={960} s={36} c="#fff" sw={3.5} />
      </A>
      {[1006, 1077].map((y) => <Box key={y} x={1306} y={y} w={52} h={47} r={12} bg="#f7faff" style={{ border: "3px solid #aab9dc" }} />)}
      <T x={1384} y={960} s={28} w={285}>Review & close Phase 1</T>
      <T x={1384} y={1030} s={28} w={156}>Plan Sprint 5</T>
      <T x={1383} y={1101} s={28} w={249}>Finalize deployment</T>
    </>
  );
}

/* ------------------------------------------------------------------ Chat */

const QUESTION = "What is the status of Vizior Platform?";
const ANSWER = [
  ["Vizior Platform is 72% complete", 560],
  ["Status: In Progress, owned by Mainak", 580],
  ["Next step: Complete Sprint 3", 460],
  ["At risk: Ops Automation Setup, due Dec 30", 660],
  ["Want me to draft an update for the team?", 650],
] as const;

export function Chat() {
  const nav = [
    { i: MessageSquare, y: 247, w: 123, t: "AI Chat" },
    { i: Layers, y: 359, w: 140, t: "Projects" },
    { i: SquareCheck, y: 470, w: 214, t: "Deliverables" },
    { i: BookOpen, y: 583, w: 197, t: "Knowledge" },
    { i: Sparkles, y: 696, w: 224, t: "Automations" },
    { i: UsersRound, y: 809, w: 97, t: "Team" },
  ];
  const cards = [
    { x: 588, y: 570, w: 283, i: FileText, ix: 728, iy: 646, c: "#5b3fe6", halo: "#e2dbfb", a: ["Plan", 696, 63], b: ["a project", 664, 127] },
    { x: 920, y: 571, w: 301, i: Bars, ix: 1067, iy: 649, c: BLUE, halo: "#d3e6ff", a: ["Check", 1021, 92], b: ["delivery status", 964, 211] },
    { x: 1268, y: 573, w: 300, i: Sparkles, ix: 1417, iy: 650, c: "#6a3ee8", halo: "#e8defc", a: ["Generate", 1355, 132], b: ["a quick update", 1319, 212] },
    { x: 1592, y: 574, w: 270, i: CodeXml, ix: 1727, iy: 652, c: BLUE, halo: "#d3e6ff", a: ["Review", 1676, 102], b: ["requirements", 1632, 189] },
  ];
  return (
    <>
      <Sidebar w={545}>
        <Mark x={77} y={80} w={86} tone="deep" />
        <T x={182} y={106} s={42} w={147} b={700}>Wazeer</T>
        <Box x={434} y={87} w={43} h={40} r={9} style={{ border: "3.5px solid " + INK }} />
        <Ic i={ArrowRightLeft} x={456} y={107} s={26} sw={2.6} />
        <Box x={52} y={196} w={455} h={100} r={28} bg="#c2dbff" />
        {nav.map((n) => {
          const on = n.t === "AI Chat";
          return (
            <div key={n.t}>
              <Ic i={n.i} x={118} y={n.y - 1} s={54} c={on ? BLUE : INK} />
              <T x={180} y={n.y} s={35} w={n.w} c={on ? BLUE : INK}>{n.t}</T>
            </div>
          );
        })}
        <Box x={70} y={1030} w={86} h={86} r={43} bg="linear-gradient(135deg,#8f7bff,#7a5cf5)" />
        <T x={96} y={1074} s={34} w={33} b={700} c="#fff">M</T>
        <T x={185} y={1053} s={33} w={165} b={700}>Mainak C.</T>
        <T x={186} y={1096} s={28} w={156} b={500} c={SUB}>Workspace</T>
        <Ic i={ChevronDown} x={481} y={1074} s={46} />
      </Sidebar>
      <Box x={541} y={22} w={1360} h={1146} r={60} bg="rgba(247,249,255,.82)" />
      <Ic i={Share} x={1699} y={101} s={50} sw={2.4} />
      <Ic i={Ellipsis} x={1794} y={102} s={52} sw={3} fill={INK} />
      <A a="a-welcome">
        <Mark x={1149} y={243} w={145} />
        <T x={856} y={404} s={57} w={771} b={700}>How can I help you today?</T>
        <T x={750} y={485} s={32} w={1010} b={500} c="#3c4875">Ask, plan, build, or get updates on your delivery — with Wazeer AI.</T>
        {cards.map((c) => (
          <div key={c.a[0]}>
            <Card x={c.x} y={c.y} w={c.w} h={256} r={40} />
            <Box x={c.ix - 49} y={c.iy - 46} w={98} h={92} r={38} bg={c.halo} />
            <Ic i={c.i} x={c.ix} y={c.iy} s={56} c={c.c} sw={2.4} />
            <T x={c.a[1] as number} y={c.iy + 83} s={30} w={c.a[2] as number}>{c.a[0] as string}</T>
            <T x={c.b[1] as number} y={c.iy + 123} s={30} w={c.b[2] as number}>{c.b[0] as string}</T>
          </div>
        ))}
      </A>

      <A a="story a-bubble" o="1860px 250px">
        <Box x={1080} y={200} w={780} h={104} r={44} bg={BLUE} />
        <T x={1125} y={252} s={33} w={690} b={500} c="#fff">{QUESTION}</T>
      </A>
      <A a="story a-search">
        <Mark x={600} y={368} w={80} />
        <T x={705} y={390} s={32} w={520} b={500} c={SUB}>Searching Jira, GitHub and Drive</T>
        {[0, 1, 2].map((i) => (
          <Box key={i} x={1245 + i * 34} y={384} w={18} h={18} r={9} bg={BLUE} style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </A>
      <A a="story a-answer">
        <Mark x={600} y={368} w={80} />
        <Card x={705} y={345} w={1155} h={450} r={44} />
        {ANSWER.map(([text, w], i) => (
          <T key={text} x={755} y={420 + i * 75} s={i ? 32 : 36} w={w} b={i ? 500 : 700} className="a-type" delay={3.5 + i * 0.6}>{text}</T>
        ))}
      </A>

      <Card x={592} y={978} w={1272} h={134} r={67} />
      <Box x={621} y={1006} w={78} h={78} r={39} bg="#e2eafb" />
      <Ic i={Plus} x={660} y={1045} s={48} />
      <T x={730} y={1047} s={33} w={291} b={500} c="#3c4875" className="a-placeholder">Message Wazeer...</T>
      <T x={730} y={1047} s={33} w={690} b={500} className="story a-compose">{QUESTION}</T>
      <Ic i={Mic} x={1716} y={1047} s={52} />
      <A a="a-send" o="1808px 1046px">
        <Box x={1766} y={1004} w={84} h={84} r={42} bg="#1763ff" />
        <Ic i={ArrowRight} x={1808} y={1046} s={48} c="#fff" sw={2.6} />
      </A>
    </>
  );
}
