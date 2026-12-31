"use client";

import { CircleCheck, CirclePlay, Hourglass } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Board, CELL, Client, DateCell, Owner, StatusPill, TwoLine } from "@/components/board/Board";
import { FormModal, type Form } from "@/components/clients/FormModal";
import { StartIntake } from "@/components/clients/StartIntake";
import type { ClientDetails } from "@/types/client";
import type { Intake as IntakeRecord } from "@/types/intake";

const MONEY = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const DAY = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

const PILL = { New: CirclePlay, "In Review": Hourglass, Approved: CircleCheck } as const;

const PRIORITY = {
  High: ["#fdecee", "#a11d1d"],
  Medium: ["#fdf0d2", "#9a4d00"],
  Low: ["#eef0f6", "#56628c"],
} as const;
const RANK = { High: 0, Medium: 1, Low: 2 };

export function Intake({ intakes, waiting = [] }: { intakes?: IntakeRecord[]; waiting?: { id: number; name: string }[] }) {
  const router = useRouter();
  const [picking, setPicking] = useState(false);
  const [client, setClient] = useState<ClientDetails | null>(null);

  // An intake is built from a client's research, so the client is chosen first.
  const picker: Form = waiting.length
    ? {
        title: "New Intake",
        action: "Next",
        fields: [{ key: "client", label: "Client", type: "select", required: true, options: waiting.map((c) => c.name), value: waiting[0].name, wide: true }],
        submit: async (values) => {
          const id = waiting.find((c) => c.name === values.client)?.id;
          const response = await fetch(`/api/clients/${id}/intake`).catch(() => null);
          const reply = (await response?.json().catch(() => null)) as { client?: ClientDetails; error?: string } | null;
          if (!response?.ok || !reply?.client) return reply?.error ?? "Could not load the research. Please try again.";
          setClient(reply.client);
          return null;
        },
      }
    : {
        title: "No client is waiting for an intake. Research a new client first.",
        action: "Go to Client Research",
        fields: [],
        submit: async () => {
          router.push("/client-research");
          return null;
        },
      };

  return (
    <>
    <Board
      title="Intake"
      subtitle="Capture, review and approve incoming client requests."
      searchHint="Search clients or requests..."
      noun="intakes"
      rows={intakes}
      href={(r) => `/intake/${r.id}`}
      text={(r) => `${r.client} ${r.title} ${r.service} ${r.source} ${r.owner} ${r.priority}`}
      tabs={["All", "New", "In Review", "Approved"]}
      action="New Intake"
      onAction={intakes ? () => setPicking(true) : undefined}
      columns={[
        { label: "Client", sort: (r) => r.client },
        { label: "Request", sort: (r) => r.title },
        { label: "Owner" },
        { label: "Priority", sort: (r) => RANK[r.priority] },
        { label: "Estimate", sort: (r) => r.estimate },
        { label: "Received", sort: (r) => r.received },
        { label: "Status", sort: (r) => r.status },
      ]}
      cells={(r) => {
        const [bg, fg] = PRIORITY[r.priority];
        return (
          <>
            <td className={CELL}><Client logo={r.logo} name={r.client} about={`Source: ${r.source}`} /></td>
            <td className={CELL}><TwoLine name={r.title} about={r.service} /></td>
            <td className={CELL}><Owner name={r.owner} /></td>
            <td className={CELL}><span className="inline-flex h-8 items-center rounded-xl px-2.5 font-bold" style={{ background: bg, color: fg }}>{r.priority}</span></td>
            <td className={CELL}>{r.estimate ? MONEY.format(r.estimate) : "—"}</td>
            <td className={CELL}><DateCell>{DAY.format(new Date(r.received)).replace("Sept", "Sep")}</DateCell></td>
            <td className={CELL}><StatusPill status={r.status} icon={PILL[r.status]} /></td>
          </>
        );
      }}
    />
    {picking && <FormModal form={picker} onClose={() => setPicking(false)} />}
    {client && <StartIntake client={client} onClose={() => setClient(null)} />}
    </>
  );
}
