"use client";

import { CircleAlert, CircleCheck, CirclePlay } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormModal, type Form } from "@/components/clients/FormModal";
import { send } from "@/components/workspace/useWorkspace";
import { DISCOVERY_STATUSES, type Engagement } from "@/types/intake";
import { Board, CELL, Client, DateCell, Owner, StatusPill, TwoLine } from "./Board";

const DAY = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

const PILL = { "In Progress": CirclePlay, "On Hold": CircleAlert, Done: CircleCheck } as const;

export function Discovery({ engagements, waiting = [] }: { engagements?: Engagement[]; waiting?: { id: number; name: string }[] }) {
  const router = useRouter();
  const [picking, setPicking] = useState(false);

  // Discovery carries an intake forward, so the intake is chosen first.
  const picker: Form = waiting.length
    ? {
        title: "New Discovery",
        action: "Start discovery",
        fields: [{ key: "intake", label: "Intake", type: "select", required: true, options: waiting.map((i) => i.name), value: waiting[0].name, wide: true }],
        submit: async (values) => {
          const id = waiting.find((i) => i.name === values.intake)?.id;
          const failed = await send(`/api/intakes/${id}`, "PATCH", { discovery: "In Progress" });
          if (failed) return failed;
          router.push(`/discovery/${id}`);
          return null;
        },
      }
    : {
        title: "No intake is waiting for discovery. Start a new intake first.",
        action: "Go to Intake",
        fields: [],
        submit: async () => {
          router.push("/intake");
          return null;
        },
      };

  return (
    <>
    <Board
      title="Discovery"
      subtitle="Client engagements and discovery work at a glance."
      searchHint="Search clients or engagements..."
      noun="engagements"
      rows={engagements}
      href={(r) => `/discovery/${r.id}`}
      text={(r) => `${r.client} ${r.industry} ${r.title} ${r.service} ${r.owner}`}
      tabs={["All", ...DISCOVERY_STATUSES]}
      action="New Discovery"
      onAction={engagements ? () => setPicking(true) : undefined}
      columns={[
        { label: "Client", sort: (r) => r.client },
        { label: "Industry", sort: (r) => r.industry },
        { label: "Engagement", sort: (r) => r.title },
        { label: "Owner" },
        { label: "Last Updated", sort: (r) => r.updated },
        { label: "Status", sort: (r) => r.status },
      ]}
      cells={(r) => (
        <>
          <td className={CELL}><Client logo={r.logo} name={r.client} about={r.service} /></td>
          <td className={CELL}>{r.industry}</td>
          <td className={CELL}><TwoLine name={r.title} about={r.service} /></td>
          <td className={CELL}><Owner name={r.owner} /></td>
          <td className={CELL}><DateCell>{DAY.format(new Date(r.updated)).replace("Sept", "Sep")}</DateCell></td>
          <td className={CELL}><StatusPill status={r.status} icon={PILL[r.status]} /></td>
        </>
      )}
    />
    {picking && <FormModal form={picker} onClose={() => setPicking(false)} />}
    </>
  );
}
