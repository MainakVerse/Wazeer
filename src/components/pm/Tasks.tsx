"use client";

import { Bookmark, Bug, ChevronsUp, ChevronDown, ChevronUp, Columns3, Equal, List, SquareCheckBig, Zap, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Chip, Frame, Intro, PANEL } from "@/components/analysis/Frame";
import { CELL, Owner } from "@/components/board/Board";
import { RecordDialog, type Editing } from "@/components/workspace/RecordDialog";
import { RowButtons } from "@/components/workspace/RecordsBoard";
import { send } from "@/components/workspace/useWorkspace";
import { day, today } from "@/lib/figures";
import { KINDS } from "@/lib/records";
import type { Entry, Workspace } from "@/types/workspace";

const STATUSES = KINDS.task.find((f) => f.key === "status")!.options!;

type Marks = Record<string, readonly [LucideIcon, string]>;
const TYPES: Marks = { Epic: [Zap, "#6b21d4"], Story: [Bookmark, "#0a7a1f"], Task: [SquareCheckBig, "#0a46e0"], Bug: [Bug, "#c00d1e"] };
const PRIORITY: Marks = { Highest: [ChevronsUp, "#c00d1e"], High: [ChevronUp, "#d9480f"], Medium: [Equal, "#b45f00"], Low: [ChevronDown, "#0a46e0"] };

function Mark({ of, name }: { of: Marks; name: string }) {
  const [Icon, colour] = of[name] ?? TYPES.Task;
  return <Icon size={17} strokeWidth={2.6} color={colour} className="shrink-0" role="img" aria-label={name} />;
}

/** The tasks of the projects, as a Kanban board or a list. */
export function Tasks({ data, reload }: { data: Workspace; reload: () => Promise<void> }) {
  const [view, setView] = useState<"Board" | "List">("Board");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [dragged, setDragged] = useState<number | null>(null);

  const of = (t: Entry) => data.projects.find((p) => p.id === t.projectId);
  const key = (t: Entry) => `${of(t)?.code ?? "TASK"}-${t.id}`;
  const all = data.records.filter((r) => r.kind === "task");
  const q = search.trim().toLowerCase();
  const tasks = all.filter((t) => `${key(t)} ${Object.values(t.data).join(" ")} ${of(t)?.name}`.toLowerCase().includes(q));

  const open = (t?: Entry) =>
    setEditing({
      title: t ? `Edit ${key(t)}` : "New Task",
      fields: KINDS.task,
      initial: t ? { ...t.data, projectId: t.projectId } : { type: "Task", priority: "Medium", status: "To Do" },
      url: t ? `/api/records/${t.id}` : "/api/records",
      method: t ? "PATCH" : "POST",
      extra: { kind: "task" },
    });
  const move = async (id: number | null, status: string) => {
    const task = all.find((t) => t.id === id);
    if (!task || task.data.status === status) return;
    const failed = await send(`/api/records/${task.id}`, "PATCH", { ...task.data, projectId: task.projectId, status });
    if (failed) window.alert(failed);
    await reload();
  };
  const remove = async (t: Entry) => {
    if (!window.confirm(`Delete "${t.data.title}"? This cannot be undone.`)) return;
    const failed = await send(`/api/records/${t.id}`, "DELETE");
    if (failed) window.alert(failed);
    await reload();
  };
  const status = (t: Entry) => (
    <select aria-label={`Status of ${key(t)}`} value={String(t.data.status)} onChange={(e) => void move(t.id, e.target.value)} className="h-8 cursor-pointer rounded-lg border border-[#d5def5] bg-[#f3f6ff] px-2 text-[12px] font-bold uppercase">
      {STATUSES.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
  const late = (t: Entry) => t.data.status !== "Done" && t.data.due && String(t.data.due) < today();

  return (
    <Frame title="Project Management">
      <Intro text="Plan the work and move it to done." placeholder="Search tasks..." query={search} onQuery={setSearch} action="New Task" onAction={() => open()}>
        <div className="mr-auto flex flex-wrap gap-3">
          {([["Board", Columns3], ["List", List]] as const).map(([name, Icon]) => (
            <Chip key={name} on={view === name} onClick={() => setView(name)}><span className="flex items-center gap-2"><Icon size={19} aria-hidden />{name}</span></Chip>
          ))}
        </div>
      </Intro>

      {view === "Board" ? (
        <div className="flex min-h-[420px] flex-1 gap-3 overflow-x-auto">
          {STATUSES.map((column) => {
            const cards = tasks.filter((t) => t.data.status === column);
            return (
              <section key={column} aria-label={column} onDragOver={(e) => e.preventDefault()} onDrop={() => void move(dragged, column)} className="flex min-h-0 min-w-[220px] flex-1 flex-col gap-2 rounded-2xl bg-[#dfe6fa] p-2">
                <h2 className="px-1 text-[13px] font-bold uppercase">{column} <span className="text-[#56628c]">{cards.length}</span></h2>
                <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto">
                  {cards.map((t) => (
                    <li key={t.id} draggable onDragStart={() => setDragged(t.id)} className={`${PANEL} flex shrink-0 cursor-grab flex-col gap-2 p-3`}>
                      <button type="button" onClick={() => open(t)} className="cursor-pointer text-left text-[13px] font-bold hover:text-[#0a3df5]">{t.data.title}</button>
                      <p className="truncate text-[11px] font-medium text-[#4a567f]">{of(t)?.client}{t.data.phase ? ` · ${t.data.phase}` : ""}</p>
                      <div className="flex items-center gap-2 text-[12px] font-bold">
                        <Mark of={TYPES} name={String(t.data.type)} />
                        <span className="truncate">{key(t)}</span>
                        <span className="ml-auto" />
                        <Mark of={PRIORITY} name={String(t.data.priority)} />
                        {t.data.points !== "" && t.data.points !== undefined && <span className="rounded-full bg-[#e8ecf6] px-2">{t.data.points}</span>}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                        {status(t)}
                        <span className={late(t) ? "font-bold text-[#c00d1e]" : ""}>{t.data.due ? day(String(t.data.due)) : ""}</span>
                      </div>
                      <p className="text-[12px] font-medium">{t.data.assignee || "Unassigned"}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      ) : (
        <div className={`${PANEL} min-h-[420px] flex-1 overflow-auto`}>
          <table aria-label="Tasks" className="w-full whitespace-nowrap text-left text-[13px] font-medium leading-tight">
            <thead className="sticky top-0 bg-[#04277c] text-white">
              <tr>{["Type", "Key", "Summary", "Status", "Priority", "Assignee", "Due", "Points", "Actions"].map((h) => <th key={h} scope="col" className="h-12 px-2 font-bold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id} className="h-12 border-t border-[#e4e9f8] hover:bg-[#f8faff]">
                  <td className={CELL}><Mark of={TYPES} name={String(t.data.type)} /></td>
                  <td className={`${CELL} font-bold text-[#0a3df5]`}>{key(t)}</td>
                  <td className={`${CELL} max-w-[420px] whitespace-normal`}><button type="button" onClick={() => open(t)} className="cursor-pointer text-left font-bold">{t.data.title}</button></td>
                  <td className={CELL}>{status(t)}</td>
                  <td className={CELL}><span className="flex items-center gap-1.5"><Mark of={PRIORITY} name={String(t.data.priority)} />{t.data.priority}</span></td>
                  <td className={CELL}>{t.data.assignee ? <Owner name={String(t.data.assignee)} /> : "Unassigned"}</td>
                  <td className={`${CELL} ${late(t) ? "font-bold text-[#c00d1e]" : ""}`}>{t.data.due ? day(String(t.data.due)) : "—"}</td>
                  <td className={`${CELL} text-right tabular-nums`}>{t.data.points === "" ? "—" : t.data.points}</td>
                  <td className={CELL}><RowButtons name={key(t)} onEdit={() => open(t)} onDelete={() => void remove(t)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!tasks.length && <p role="status" className="p-6 text-center">{all.length ? "No tasks match." : "No tasks yet."}</p>}
        </div>
      )}

      {editing && (
        <RecordDialog editing={editing} data={data} onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            const failed = await send(editing.url, editing.method, values);
            if (!failed) await reload();
            return failed;
          }} />
      )}
    </Frame>
  );
}
