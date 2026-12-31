"use client";

import {
  Calendar, ChevronDown, ChevronsLeft, ChevronsRight, Clock3, FileText,
  MessageSquareMore, Mic, Paperclip, Pencil, Plus, SendHorizontal,
} from "lucide-react";
import { useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import { Box, Ic, Mark, T } from "@/components/hero/primitives";
import { Header, HEADER_HEIGHT } from "@/components/layout/Header";
import { DASHBOARD_SIDEBAR, Sidebar, studioScale } from "@/components/layout/Sidebar";
import { useStudio } from "@/components/layout/Studio";

/* All coordinates are pixels of the 1672 x 941 mockup. Its sidebar is 279 wide; the studio's is
   wider, so the content beside it makes up the difference. */
const W = 1672;
const H = 941;
const WIDER = DASHBOARD_SIDEBAR.width - 279;
const BLUE = "#0759f2";
const MUTED = "#56628c";
const PANEL = 329; // chat history width

// [icon, prompt, box x, box y, box width, icon x, text x, text width]
const PROMPTS = [
  [Clock3, "What’s overdue?", 487, 642, 319, 526, 558, 126],
  [FileText, "Summarise this discovery call", 825, 642, 325, 863, 894, 221],
  [Pencil, "Draft a statement of work", 481, 722, 325, 520, 552, 194],
  [Calendar, "Which renewals are coming up?", 825, 722, 325, 862, 893, 236],
] as const;

/* Sample history from the mockup: [group, label y, [title, centre y, width][]] */
const HISTORY: readonly (readonly [string, number, readonly (readonly [string, number, number])[]])[] = [
  ["Today", 264, [["Overdue tasks and next steps", 309, 207], ["Discovery call summary – Crest ...", 356, 235], ["Draft SOW for Bharat Retail", 403, 193]]],
  ["Yesterday", 465, [["Renewals due in next 90 days", 509, 207], ["Budget burn for active projects", 556, 219]]],
  ["This Week", 612, [["Engagement health overview", 656, 203], ["Security findings – Delta EduTech", 703, 235], ["Prepare weekly delivery update", 750, 222]]],
];

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const snapshot = () => `${document.documentElement.clientWidth}x${window.innerHeight}`;

const ROUND = "absolute flex cursor-pointer items-center justify-center rounded-full border border-[#dbe3f8] bg-white/80 text-[#0a1240] shadow-[0_4px_14px_rgba(52,96,200,.12)] hover:bg-white";

function Round({ x, y, d, label, onClick, pressed, children }: {
  x: number; y: number; d: number; label: string; onClick?: () => void; pressed?: boolean; children: ReactNode;
}) {
  return (
    <button type="button" className={ROUND} style={{ left: x - d / 2, top: y - d / 2, width: d, height: d }} aria-label={label} title={label} aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}

/** A group that slides by dx, dy as the screen gives more or less room than the mockup. */
function Shift({ dx = 0, dy = 0, children }: { dx?: number; dy?: number; children: ReactNode }) {
  return <div className="absolute left-0 top-0" style={{ transform: `translate(${dx}px,${dy}px)` }}>{children}</div>;
}

function useComposer() {
  const [text, setText] = useState("");
  const [file, setFile] = useState("");
  return { text, setText, file, setFile };
}
type ComposerProps = {
  c: ReturnType<typeof useComposer>;
  inputRef: RefObject<HTMLInputElement | null>;
  onFill: (prompt: string) => void;
};

function Welcome({ c, inputRef, onFill }: ComposerProps) {
  return (
    <>
      <Mark x={716} y={249} w={90} />
      <T x={820} y={275} s={53} w={172} b={800}>Wazeer</T>
      <h2 className="contents"><T x={511} y={362} s={41} w={666} b={800}>What do you need to move forward?</T></h2>
      <T x={502} y={418} s={20} w={675} b={500} c={MUTED}>Ask about your engagements, clients, tasks, documents, budgets or renewals.</T>

      <form onSubmit={(e) => e.preventDefault()}>
        <Box x={331} y={496} w={975} h={107} r={38} bg="#eef3fe" style={{ boxShadow: "0 12px 30px rgba(52,96,200,.16), inset 0 0 0 2px #dfe7fb" }} />
        <input
          ref={inputRef} value={c.text} onChange={(e) => c.setText(e.target.value)}
          aria-label="Message" placeholder="Ask Wazeer anything about your delivery work..."
          className="absolute bg-transparent font-medium text-[#0a1240] outline-none placeholder:text-[#56628c]"
          style={{ left: 368, top: 529, width: 699, height: 40, fontSize: 17 }}
        />
        <label title={c.file || "Attach a file"} className={ROUND} style={{ left: 1095, top: 522, width: 55, height: 55 }}>
          <Paperclip size={25} aria-hidden />
          <input type="file" className="sr-only" aria-label="Attach a file" onChange={(e) => c.setFile(e.target.files?.[0]?.name ?? "")} />
          {c.file && <span className="absolute right-1 top-1 h-3 w-3 rounded-full" style={{ background: BLUE }} />}
        </label>
        <Round x={1187} y={549} d={55} label="Voice input (coming soon)">
          <Mic size={26} fill="currentColor" aria-hidden />
        </Round>
        <button type="submit" aria-label="Send" title="Send (assistant not connected yet)" className="absolute flex cursor-pointer items-center justify-center rounded-full text-white hover:brightness-110" style={{ left: 1227, top: 521, width: 56, height: 56, background: BLUE, boxShadow: "0 6px 16px rgba(7,89,242,.35)" }}>
          <SendHorizontal size={28} fill="#fff" stroke={BLUE} strokeWidth={1.6} aria-hidden />
        </button>
      </form>

      {PROMPTS.map(([Icon, prompt, x, y, w, ix, tx, tw]) => (
        <button key={prompt} type="button" onClick={() => onFill(prompt)} aria-label={prompt} className="cursor-pointer">
          <Box x={x} y={y} w={w} h={66} r={22} bg="#f9faff" style={{ boxShadow: "inset 0 0 0 1.5px #dbe3f8, 0 6px 16px rgba(52,96,200,.1)" }} />
          <Ic i={Icon} x={ix} y={y + 33} s={29} c={BLUE} />
          <T x={tx} y={y + 33} s={17} w={tw}>{prompt}</T>
        </button>
      ))}
    </>
  );
}

function History({ extra, onNew, onClose }: { extra: number; onNew: () => void; onClose: () => void }) {
  return (
    <aside aria-label="Chat history">
      <Box x={1343} y={106} w={PANEL} h={826 + extra} r={24} bg="#f4f7fe" style={{ boxShadow: "0 8px 30px rgba(52,96,200,.14), inset 0 0 0 1.5px #e1e8fa" }} />
      <h2 className="contents"><T x={1366} y={146} s={23} w={127} b={700}>Chat History</T></h2>
      <Round x={1630} y={146} d={33} label="Hide chat history" onClick={onClose}><ChevronsRight size={21} className="rotate-180" /></Round>
      <button type="button" onClick={onNew} aria-label="New Chat" className="cursor-pointer">
        <Box x={1365} y={187} w={282} h={45} r={15} bg="#cfdffd" />
        <Ic i={Plus} x={1390} y={209} s={22} c={BLUE} sw={2.4} />
        <T x={1413} y={209} s={16.5} w={75} c={BLUE}>New Chat</T>
      </button>
      {HISTORY.map(([group, gy, chats]) => (
        <div key={group}>
          <T x={1366} y={gy} s={14.5} b={500} c="#6a759c">{group}</T>
          {chats.map(([title, y, w]) => (
            <button key={title} type="button" title={title} aria-label={title} className="group cursor-pointer">
              <Box x={1365} y={y - 20} w={282} h={40} r={12} />
              <Ic i={MessageSquareMore} x={1384} y={y} s={20} />
              <T x={1410} y={y} s={15.5} w={w} b={500} className="group-hover:underline">{title}</T>
            </button>
          ))}
        </div>
      ))}
      <button type="button" aria-label="Show older chats" className="cursor-pointer">
        <T x={1369} y={819} s={16.5} w={131} c={BLUE}>Show older chats</T>
        <Ic i={ChevronDown} x={1517} y={820} s={22} c={BLUE} sw={2.4} />
      </button>
    </aside>
  );
}

export function Chatbot() {
  const { user, collapsed, toggle } = useStudio();
  // Empty on the server; the canvas renders once the viewport is known.
  const size = useSyncExternalStore(subscribe, snapshot, () => "");
  const [vw, vh] = size.split("x").map(Number);
  const [history, setHistory] = useState(true);
  const c = useComposer();
  const inputRef = useRef<HTMLInputElement>(null);
  const fill = (prompt: string) => { c.setText(prompt); inputRef.current?.focus(); };
  const reset = () => { c.setFile(""); fill(""); };
  const compact = vw / vh < 1.2 || vw < 900 || vh < 500;
  const s = studioScale(vw, vh, collapsed);
  // Spare room beyond the mockup, in design pixels.
  const dw = vw / s - W - WIDER;
  const dh = vh / s - H;
  const left = collapsed ? DASHBOARD_SIDEBAR.rail : DASHBOARD_SIDEBAR.width;
  const freed = DASHBOARD_SIDEBAR.width - left;
  // The history panel is drawn at y = 106; move it to sit just under the header.
  const under = HEADER_HEIGHT / s + 12 - 106;

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#f8f9fe] text-[#0a1240]">
      {size && <Header title="AI Chatbot" left={compact ? 0 : left * s} />}
      {size && !compact && (
        <div className="absolute left-0 top-0 origin-top-left" style={{ width: vw / s, height: vh / s, transform: `scale(${s})` }}>
          <Sidebar g={DASHBOARD_SIDEBAR} active="AI Chatbot" user={user} height={vh / s} collapsed={collapsed} onToggle={toggle} />
          <Shift dx={(dw + 2 * WIDER - freed + (history ? 0 : PANEL)) / 2} dy={dh / 2}><Welcome c={c} inputRef={inputRef} onFill={fill} /></Shift>
          <Shift dx={dw + WIDER} dy={under}>
            {history
              ? <History extra={dh - under} onNew={reset} onClose={() => setHistory(false)} />
              : <Round x={1630} y={146} d={40} label="Show chat history" onClick={() => setHistory(true)}><ChevronsLeft size={22} /></Round>}
          </Shift>
        </div>
      )}
      {size && compact && <Compact c={c} inputRef={inputRef} onFill={fill} />}
    </main>
  );
}

/** Narrow screens: the same parts in a single flowing column. */
function Compact({ c, inputRef, onFill }: ComposerProps) {
  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4" style={{ paddingTop: HEADER_HEIGHT + 16 }}>
      <h2 className="text-center text-2xl font-extrabold">What do you need to move forward?</h2>
      <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 rounded-full border border-[#dfe7fb] bg-[#eef3fe] p-2">
        <input ref={inputRef} value={c.text} onChange={(e) => c.setText(e.target.value)} aria-label="Message" placeholder="Ask Wazeer anything..." className="min-w-0 flex-1 bg-transparent px-3 outline-none" />
        <button type="submit" aria-label="Send" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white" style={{ background: BLUE }}><SendHorizontal size={20} /></button>
      </form>
      <div className="grid gap-2 sm:grid-cols-2">
        {PROMPTS.map(([Icon, prompt]) => (
          <button key={prompt} type="button" onClick={() => onFill(prompt)} className="flex items-center gap-3 rounded-2xl border border-[#dbe3f8] bg-white p-3 text-left font-semibold">
            <Icon size={22} color={BLUE} aria-hidden /> {prompt}
          </button>
        ))}
      </div>
      <section>
        <h2 className="mb-2 font-bold">Chat History</h2>
        {HISTORY.flatMap(([, , chats]) => chats).map(([title]) => (
          <p key={title} className="flex items-center gap-3 py-2 text-sm font-medium"><MessageSquareMore size={18} aria-hidden /> {title}</p>
        ))}
      </section>
    </div>
  );
}
