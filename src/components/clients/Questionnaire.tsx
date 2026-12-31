"use client";

import { CircleCheck, CircleDashed, ListChecks, Plus, Sparkles, Trash2 } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";
import { PANEL } from "@/components/analysis/Frame";
import { IconButton, PRIMARY, type Change } from "@/components/clients/shared";
import { QUESTION_GROUPS, type ClientDetails, type QuestionGroup } from "@/types/client";

const INPUT = "h-10 min-w-0 flex-1 rounded-xl border border-[#d5def5] bg-white px-3 text-[14px] font-medium outline-none focus:border-[#0a3df5]";
const DONE = "#0b8a3a";

function Tile({ value, label, ink }: { value: number; label: string; ink: string }) {
  return (
    <div className="rounded-xl px-3 py-2" style={{ background: `${ink}14` }}>
      <p className="text-[22px] font-bold leading-tight" style={{ color: ink }}>{value}</p>
      <p className="text-[11px] font-bold">{label}</p>
    </div>
  );
}

export function Questionnaire({ client, change }: { client: ClientDetails; change: Change }) {
  const [text, setText] = useState("");
  const [group, setGroup] = useState<QuestionGroup>("Scope");
  const [context, setContext] = useState("");
  // Ticks show at once, ahead of the save.
  const [questions, tick] = useOptimistic(client.questionnaire, (all, next: { id: string; done: boolean }) => all.map((q) => (q.id === next.id ? { ...q, done: next.done } : q)));
  const [, start] = useTransition();

  const total = questions.length;
  const answered = questions.filter((q) => q.done).length;
  const share = total ? Math.round((answered / total) * 100) : 0;
  const added = questions.filter((q) => q.origin !== "Research");

  return (
    <div role="tabpanel" aria-label="Questionnaire" className="grid grid-cols-1 gap-3 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,4fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
      <section className={`${PANEL} flex min-h-0 flex-col gap-2 p-3`}>
        <form
          className="flex shrink-0 flex-wrap gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            await change.run("add", { action: "add-question", text, group });
            setText("");
          }}
        >
          <input value={text} onChange={(e) => setText(e.target.value)} required maxLength={500} aria-label="New question" placeholder="Write your own question…" className={INPUT} />
          <select value={group} onChange={(e) => setGroup(e.target.value as QuestionGroup)} aria-label="Question group" className="h-10 w-52 cursor-pointer rounded-xl border border-[#d5def5] bg-white px-3 text-[14px] font-bold">
            {QUESTION_GROUPS.map((g) => <option key={g}>{g}</option>)}
          </select>
          <button type="submit" disabled={Boolean(change.busy)} className={PRIMARY}><Plus size={18} aria-hidden /> Add question</button>
        </form>
        <form
          className="flex shrink-0 flex-wrap gap-2 rounded-xl bg-[#eef2ff] p-2"
          onSubmit={(e) => {
            e.preventDefault();
            void change.run("ai", { action: "ai-questions", context });
          }}
        >
          <input value={context} onChange={(e) => setContext(e.target.value)} required maxLength={2000} aria-label="Context for the AI" placeholder="Give a context, e.g. they want to move billing data to the cloud…" className={INPUT} />
          <button type="submit" disabled={Boolean(change.busy)} className={PRIMARY}><Sparkles size={18} aria-hidden /> {change.busy === "ai" ? "Thinking…" : "Ask AI for 5 questions"}</button>
        </form>

        <div className="min-h-0 flex-1 overflow-auto pr-1">
          {!total && <p className="py-10 text-center text-[13px] font-medium text-[#56628c]">No questions yet.</p>}
          {QUESTION_GROUPS.map((name) => {
            const list = questions.filter((q) => q.group === name);
            if (!list.length) return null;
            return (
              <div key={name}>
                <h3 className="sticky top-0 bg-white py-1.5 text-[15px] font-bold text-[#04277c]">{name} ({list.filter((q) => q.done).length}/{list.length})</h3>
                <ul className="divide-y divide-[#e6ecf9]">
                  {list.map((q) => (
                    <li key={q.id} className="flex items-center gap-3 py-1.5">
                      <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                        <input
                          type="checkbox"
                          checked={q.done}
                          onChange={(e) => {
                            const done = e.target.checked;
                            start(async () => {
                              tick({ id: q.id, done });
                              await change.run("tick", { action: "tick", item: q.id, done });
                            });
                          }}
                          className="h-[18px] w-[18px] shrink-0 accent-[#0a3df5]"
                        />
                        <span className={`text-[14px] font-medium ${q.done ? "text-[#56628c] line-through" : ""}`}>{q.text}</span>
                      </label>
                      {q.origin !== "Research" && <span className="shrink-0 rounded-full bg-[#dfe9ff] px-2 py-0.5 text-[11px] font-bold text-[#0a2fd0]">{q.origin}</span>}
                      <IconButton icon={Trash2} label="Delete question" onClick={() => confirm("Delete this question?") && change.run("remove", { action: "remove-question", item: q.id })} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <aside className={`${PANEL} flex min-h-0 flex-col justify-between gap-3 overflow-auto p-3`}>
        <h3 className="flex items-center gap-2 text-[15px] font-bold"><ListChecks size={20} aria-hidden /> Progress</h3>
        <div className="grid grid-cols-2 gap-2">
          <Tile value={total} label="Total" ink="#0a3df5" />
          <Tile value={answered} label="Answered" ink={DONE} />
          <Tile value={total - answered} label="Unanswered" ink="#b45309" />
          <Tile value={added.length} label="New added" ink="#6d28d9" />
        </div>
        <figure className="flex flex-col items-center gap-2">
          <div role="img" aria-label={`${share}% answered`} className="flex h-[130px] w-[130px] items-center justify-center rounded-full" style={{ background: `conic-gradient(${DONE} ${share}%, #e6ecf9 0)` }}>
            <span className="flex h-[96px] w-[96px] flex-col items-center justify-center rounded-full bg-white text-[22px] font-bold leading-tight">{share}%<span className="text-[11px] font-medium">answered</span></span>
          </div>
          <figcaption className="flex gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1"><CircleCheck size={13} color={DONE} aria-hidden /> {answered} done</span>
            <span className="flex items-center gap-1"><CircleDashed size={13} aria-hidden /> {total - answered} left</span>
          </figcaption>
        </figure>
        <div className="flex flex-col gap-1.5">
          <h4 className="text-[13px] font-bold">Answered by group</h4>
          {QUESTION_GROUPS.map((name) => {
            const list = questions.filter((q) => q.group === name);
            const done = list.filter((q) => q.done).length;
            return (
              <div key={name} className="text-[11px] font-bold">
                <p className="flex justify-between"><span>{name}</span><span>{done}/{list.length}</span></p>
                <div className="mt-0.5 h-2 rounded-full bg-[#e6ecf9]"><div className="h-full rounded-full bg-[#0a3df5]" style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} /></div>
              </div>
            );
          })}
        </div>
        <p className="text-[11px] font-medium text-[#4a567f]">New added: {added.filter((q) => q.origin === "Added").length} by you, {added.filter((q) => q.origin === "AI").length} by AI.</p>
      </aside>
    </div>
  );
}
