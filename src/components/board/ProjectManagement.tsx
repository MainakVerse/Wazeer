"use client";

import { CalendarRange, CircleCheck, CirclePlay, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormModal, type Form } from "@/components/clients/FormModal";
import { RecordDialog, type Editing } from "@/components/workspace/RecordDialog";
import { RowButtons } from "@/components/workspace/RecordsBoard";
import { send, useWorkspace } from "@/components/workspace/useWorkspace";
import { day, rupees, today } from "@/lib/figures";
import { EDIT_PROJECT, KINDS } from "@/lib/records";
import type { Project } from "@/types/workspace";
import { Board, CELL, DateCell, Owner, StatusPill, TwoLine } from "./Board";

const PILL = { "In Progress": CirclePlay, "At Risk": TriangleAlert, Completed: CircleCheck } as const;

/** `waiting`: engagements in Discovery that are not projects yet. */
export function ProjectManagement({ waiting = [] }: { waiting?: { id: number; name: string }[] }) {
  const router = useRouter();
  const { data, error, reload } = useWorkspace();
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState<Editing | null>(null);

  const plans = new Map(data?.records.filter((r) => r.kind === "plan").map((r) => [r.projectId, r]));
  const rows = data?.projects.map((p) => {
    const plan = plans.get(p.id);
    const end = String(plan?.data.end ?? "");
    const late = p.status !== "Completed" && end !== "" && end < today();
    return { ...p, plan, end, owner: String(plan?.data.title ?? ""), start: String(plan?.data.start ?? ""), progress: Math.min(100, Number(plan?.data.progress ?? 0)), health: p.status === "At Risk" || late ? "At Risk" : "On Track" };
  });

  // A project starts from Discovery, and only once that engagement is ready for Build.
  const picker: Form = waiting.length
    ? {
        title: "New Project",
        action: "Move to Build",
        fields: [{ key: "engagement", label: "Client", type: "select", required: true, options: waiting.map((w) => w.name), value: waiting[0].name, wide: true }],
        submit: async (values) => {
          const id = waiting.find((w) => w.name === values.engagement)?.id;
          const failed = await send(`/api/discovery/${id}`, "POST", { action: "build" });
          if (failed) return failed;
          await reload();
          router.refresh();
          return null;
        },
      }
    : {
        title: "No engagement is waiting for Build. Start one in Discovery first.",
        action: "Go to Discovery",
        fields: [],
        submit: async () => {
          router.push("/discovery");
          return null;
        },
      };

  const edit = (p: Project) => setEditing({ title: `Edit ${p.name}`, fields: EDIT_PROJECT, initial: { name: p.name, value: p.value, status: p.status }, url: `/api/projects/${p.id}`, method: "PATCH" });

  return (
    <>
      <Board
        href={(r) => `/project-management/${r.id}`}
        title="Project Management"
        subtitle={error || "Plan, track and deliver client projects with complete visibility."}
        searchHint="Search projects or clients..."
        noun="projects"
        rows={rows}
        text={(r) => `${r.name} ${r.client} ${r.code} ${r.owner}`}
        tabs={["All", "In Progress", "At Risk", "Completed"]}
        action="New Project"
        onAction={data ? () => setPicking(true) : undefined}
        columns={[
          { label: "Project", sort: (r) => r.name },
          { label: "Client", sort: (r) => r.client },
          { label: "Owner" },
          { label: "Value", sort: (r) => r.value },
          { label: "Start", sort: (r) => r.start },
          { label: "End", sort: (r) => r.end },
          { label: "Progress", sort: (r) => r.progress },
          { label: "Health", sort: (r) => r.health },
          { label: "Status", sort: (r) => r.status },
        ]}
        cells={(r) => {
          const risk = r.health === "At Risk";
          return (
            <>
              <td className={CELL}><Link href={`/project-management/${r.id}`} prefetch onClick={(e) => e.stopPropagation()} className="block w-[220px] hover:text-[#0a3df5] hover:underline"><TwoLine name={r.name} about={r.code} /></Link></td>
              <td className={CELL}><span title={r.client} className="block w-[180px] truncate">{r.client}</span></td>
              <td className={CELL}>{r.owner ? <Owner name={r.owner} /> : "—"}</td>
              <td className={`${CELL} text-right tabular-nums`}>{r.value ? rupees(r.value) : "—"}</td>
              <td className={CELL}><DateCell>{day(r.start)}</DateCell></td>
              <td className={CELL}><DateCell>{day(r.end)}</DateCell></td>
              <td className={CELL}>
                <span className="block font-bold">{r.progress}%</span>
                <span className="mt-1 block h-2.5 w-full min-w-16 overflow-hidden rounded-full bg-[#dbe2f0]"><span className="block h-full rounded-full bg-[#0a3df5]" style={{ width: `${r.progress}%` }} /></span>
              </td>
              <td className={CELL}>
                <span className={`inline-flex h-8 items-center gap-2 rounded-xl px-2.5 font-bold ${risk ? "bg-[#fff3df] text-[#9a5200]" : "bg-[#e6f6e8] text-[#0b6b14]"}`}>
                  <span className={`h-2.5 w-2.5 rounded-full ${risk ? "bg-[#f0930c]" : "bg-[#12801c]"}`} />{r.health}
                </span>
              </td>
              <td className={CELL}><StatusPill status={r.status} icon={PILL[r.status]} /></td>
            </>
          );
        }}
        rowActions={(r) => (
          <span className="inline-flex gap-1" onClick={(e) => e.stopPropagation()}>
            <button type="button" aria-label={`Plan ${r.name}`} title="Owner, dates and progress" className="cursor-pointer rounded-lg p-1.5 hover:bg-[#eef3fe]"
              onClick={() => setEditing({ title: `Plan ${r.name}`, fields: KINDS.plan, initial: { ...(r.plan?.data ?? { start: today(), progress: 0 }), projectId: r.id }, url: r.plan ? `/api/records/${r.plan.id}` : "/api/records", method: r.plan ? "PATCH" : "POST", extra: { kind: "plan" } })}>
              <CalendarRange size={17} aria-hidden />
            </button>
            <RowButtons name={r.name} onEdit={() => edit(r)} />
          </span>
        )}
      />
      {picking && <FormModal form={picker} onClose={() => setPicking(false)} />}
      {editing && data && (
        <RecordDialog editing={editing} data={data} onClose={() => setEditing(null)}
          onSubmit={async (values) => {
            const failed = await send(editing.url, editing.method, values);
            if (!failed) await reload();
            return failed;
          }} />
      )}
    </>
  );
}
