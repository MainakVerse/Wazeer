"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Board, CELL, Owner, StatusPill } from "@/components/board/Board";
import { sum } from "@/lib/figures";
import type { Workspace } from "@/types/workspace";

/** Each member's load, from the tasks assigned and the hours booked. */
export function Team({ data }: { data: Workspace }) {
  const router = useRouter();
  const rows = data.records
    .filter((r) => r.kind === "member")
    .map((m) => {
      const name = String(m.data.title);
      const tasks = data.records.filter((r) => r.kind === "task" && r.data.assignee === name);
      const open = tasks.filter((t) => t.data.status !== "Done");
      const booked = data.records.filter((r) => r.kind === "resource" && r.data.person === name);
      return {
        id: m.id,
        name,
        role: String(m.data.role),
        open: open.length,
        done: tasks.length - open.length,
        points: sum(open, (t) => Number(t.data.points || 0)),
        hours: sum(booked, (r) => Number(r.data.hours || 0)),
        status: String(m.data.status),
      };
    });
  return (
    <Board
      title="Project Management"
      subtitle="Who is working on what, and how much."
      searchHint="Search people..."
      noun="people"
      rows={rows}
      text={(r) => `${r.name} ${r.role}`}
      tabs={["All", "Active", "Invited", "Suspended"]}
      action="Invite Member"
      onAction={() => router.push("/settings")}
      columns={[
        { label: "Name", sort: (r) => r.name },
        { label: "Role", sort: (r) => r.role },
        { label: "Open Tasks", sort: (r) => r.open },
        { label: "Done", sort: (r) => r.done },
        { label: "Open Points", sort: (r) => r.points },
        { label: "Booked Hours", sort: (r) => r.hours },
        { label: "Status", sort: (r) => r.status },
      ]}
      cells={(r) => (
        <>
          <td className={CELL}><Owner name={r.name} /></td>
          <td className={CELL}>{r.role}</td>
          {[r.open, r.done, r.points, r.hours].map((n, i) => <td key={i} className={`${CELL} text-right tabular-nums`}>{n}</td>)}
          <td className={`${CELL} text-center`}><StatusPill status={r.status} /></td>
        </>
      )}
      rowActions={() => <Link href="/settings" className="text-[13px] font-bold text-[#0a3df5] underline">Manage</Link>}
    />
  );
}
