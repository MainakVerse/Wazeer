"use client";

import { Eye, Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Board, CELL, StatusPill, TwoLine, type BoardProps, type Column } from "@/components/board/Board";
import { costOf, day, rupees, statusOf } from "@/lib/figures";
import { KINDS, type Field } from "@/lib/records";
import type { Entry, Workspace } from "@/types/workspace";
import { RecordDialog, type Editing } from "./RecordDialog";
import { send } from "./useWorkspace";

const ICON = "cursor-pointer rounded-lg p-1.5 hover:bg-[#eef3fe]";

export function RowButtons({ name, onEdit, onDelete, onView }: { name: string; onView?: () => void; onEdit: () => void; onDelete?: () => void }) {
  return (
    <span className="inline-flex gap-1">
      {onView && <button type="button" aria-label={`View ${name}`} title="View" onClick={onView} className={ICON}><Eye size={17} aria-hidden /></button>}
      <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit} className={ICON}><Pencil size={17} aria-hidden /></button>
      {onDelete && <button type="button" aria-label={`Delete ${name}`} title="Delete" onClick={onDelete} className={`${ICON} text-[#c00d1e]`}><Trash2 size={17} aria-hidden /></button>}
    </span>
  );
}

type Row = { id: number; status: string; entry: Entry };

/** The table of one kind of record, with its add, edit and delete. */
export function RecordsBoard({ kind, data, reload, onView, ...board }: {
  /** Opens a row's own view when it is clicked. */
  onView?: (entry: Entry) => void;
  kind: keyof typeof KINDS;
  data: Workspace;
  reload: () => void;
  between?: ReactNode;
  filters?: ReactNode;
  /** Narrows the rows to one client. */
  client?: string;
} & Pick<BoardProps<Row>, "title" | "subtitle" | "searchHint" | "noun" | "action" | "tabs">) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const fields = KINDS[kind];
  const project = (e: Entry) => data.projects.find((p) => p.id === e.projectId);
  const rows = data.records
    .filter((r) => r.kind === kind && (!board.client || project(r)?.client === board.client))
    .map((entry) => ({ id: entry.id, status: statusOf(entry), entry }));

  const shown = fields.filter((f) => f.key !== "status");
  const value = (f: Field, e: Entry) => (f.type === "project" ? (project(e)?.name ?? "") : (e.data[f.key] ?? ""));
  const cell = (f: Field, e: Entry, first: boolean) => {
    if (f.type === "project") return <TwoLine name={project(e)?.name ?? "—"} about={project(e)?.client ?? ""} />;
    if (f.type === "money") return Number(e.data[f.key]) ? rupees(Number(e.data[f.key])) : "—";
    if (f.type === "date") return day(String(e.data[f.key] ?? ""));
    const text = String(e.data[f.key] ?? "");
    return <span title={text} className={`block max-w-[260px] truncate ${first ? "font-bold" : ""}`}>{text}</span>;
  };
  const columns: Column<Row>[] = [
    ...shown.map((f) => ({ label: f.label, sort: (r: Row) => value(f, r.entry) })),
    ...(kind === "resource" ? [{ label: "Cost", sort: (r: Row) => costOf(r.entry) }] : []),
    { label: "Status", sort: (r: Row) => r.status },
  ];
  const name = (e: Entry) => String(e.data.title ?? e.data.number ?? e.data.person);
  const open = (e?: Entry) =>
    setEditing({
      title: e ? `Edit ${name(e)}` : board.action,
      fields,
      initial: e && { ...e.data, projectId: e.projectId },
      url: e ? `/api/records/${e.id}` : "/api/records",
      method: e ? "PATCH" : "POST",
      extra: { kind },
    });

  return (
    <>
      <Board
        {...board}
        onRow={onView && ((r) => onView(r.entry))}
        rows={rows}
        text={(r) => `${Object.values(r.entry.data).join(" ")} ${project(r.entry)?.name} ${project(r.entry)?.client}`}
        tabs={["All", ...board.tabs]}
        onAction={() => open()}
        columns={columns}
        cells={(r) => (
          <>
            {shown.map((f, i) => <td key={f.key} className={`${CELL} ${f.type === "money" || f.type === "number" ? "text-right tabular-nums" : ""}`}>{cell(f, r.entry, i === 0)}</td>)}
            {kind === "resource" && <td className={`${CELL} text-right tabular-nums`}>{rupees(costOf(r.entry))}</td>}
            <td className={`${CELL} text-center`}><StatusPill status={r.status} /></td>
          </>
        )}
        rowActions={(r) => (
          <RowButtons
            name={name(r.entry)}
            onView={onView && (() => onView(r.entry))}
            onEdit={() => open(r.entry)}
            onDelete={async () => {
              if (!window.confirm(`Delete "${name(r.entry)}"? This cannot be undone.`)) return;
              const failed = await send(`/api/records/${r.id}`, "DELETE");
              if (failed) window.alert(failed);
              reload();
            }}
          />
        )}
      />
      {editing && (
        <RecordDialog
          editing={editing}
          data={data}
          onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            const failed = await send(editing.url, editing.method, values);
            if (!failed) reload();
            return failed;
          }}
        />
      )}
    </>
  );
}
