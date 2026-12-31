"use client";

import { CircleAlert, CircleCheck, CirclePlay } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Board, CELL, Client, DateCell, StatusPill, TwoLine } from "@/components/board/Board";
import { FormModal, type Form } from "@/components/clients/FormModal";
import type { Client as ClientRecord } from "@/types/client";

const MONEY = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const DAY = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

const PILL = { Active: CircleCheck, Prospect: CirclePlay, "On Hold": CircleAlert } as const;

const INDUSTRIES = [
  "Agriculture", "Automotive", "Aviation", "Construction", "Consulting", "Education", "Energy", "Entertainment", "Finance", "Healthcare", "Hospitality",
  "Logistics", "Manufacturing", "Media", "Public Sector", "Real Estate", "Retail", "Shipping", "Technology", "Telecom",
];
const TOWNS = [
  "Ahmedabad", "Bengaluru", "Bhopal", "Bhubaneswar", "Chandigarh", "Chennai", "Coimbatore", "Dehradun", "Delhi", "Goa", "Gurugram", "Guwahati", "Hyderabad",
  "Indore", "Jaipur", "Kochi", "Kolkata", "Lucknow", "Mumbai", "Mysuru", "Nagpur", "Nashik", "Noida", "Patna", "Pune", "Surat", "Udaipur", "Visakhapatnam",
];
const SITES = ["Company website", "Wikipedia", "LinkedIn", "Crunchbase", "Tofler", "Zauba Corp"];

export function ClientResearch({ clients }: { clients?: ClientRecord[] }) {
  const router = useRouter();
  const [form, setForm] = useState<Form | null>(null);

  const add: Form = {
    title: "New Client",
    action: "Research client",
    busy: "Searching the web. This can take a minute or two…",
    fields: [
      { key: "name", label: "Client name", required: true },
      { key: "details", label: "Additional details", type: "textarea", placeholder: "What you already know, or what the meeting is about" },
      { key: "industry", label: "Industry", type: "select", options: INDUSTRIES },
      { key: "city", label: "Town", type: "select", options: TOWNS },
      { key: "source", label: "Website to search", type: "select", options: SITES },
      { key: "url", label: "Company website address", placeholder: "example.com" },
    ],
    submit: async (values) => {
      const response = await fetch("/api/clients", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(values) }).catch(() => null);
      const reply = (await response?.json().catch(() => null)) as { id?: number; error?: string } | null;
      if (!response?.ok || !reply?.id) return reply?.error ?? "Could not reach the server. Check your connection and try again.";
      router.refresh();
      router.push(`/client-research/${reply.id}`);
      return null;
    },
  };

  return (
    <>
    <Board
      title="Client Research"
      subtitle="Research clients and prospects before you engage them."
      searchHint="Search clients or contacts..."
      noun="clients"
      rows={clients}
      href={(c) => `/client-research/${c.id}`}
      text={(c) => `${c.name} ${c.industry} ${c.city} ${c.contactName} ${c.contactEmail}`}
      tabs={["All", "Active", "Prospect", "On Hold"]}
      action="New Client"
      onAction={() => setForm(add)}
      columns={[
        { label: "Client", sort: (c) => c.name },
        { label: "Industry", sort: (c) => c.industry },
        { label: "Contact" },
        { label: "Annual Value", sort: (c) => c.annualValue },
        { label: "Last Contacted", sort: (c) => c.lastContacted },
        { label: "Status", sort: (c) => c.status },
      ]}
      cells={(c) => (
        <>
          <td className={CELL}><Client logo={c.logo} name={c.name} about={c.city} /></td>
          <td className={CELL}>{c.industry || "—"}</td>
          <td className={CELL}><TwoLine name={c.contactName || "—"} about={c.contactEmail} /></td>
          <td className={CELL}>{c.annualValue ? MONEY.format(c.annualValue) : "—"}</td>
          <td className={CELL}><DateCell>{DAY.format(new Date(c.lastContacted)).replace("Sept", "Sep")}</DateCell></td>
          <td className={CELL}><StatusPill status={c.status} icon={PILL[c.status]} /></td>
        </>
      )}
    />
    {form && <FormModal form={form} onClose={() => setForm(null)} />}
    </>
  );
}
