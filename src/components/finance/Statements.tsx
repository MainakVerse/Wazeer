"use client";

import { Download, Printer } from "lucide-react";
import { StatusPill } from "@/components/board/Board";
import { SECONDARY } from "@/components/clients/shared";
import { Modal } from "@/components/workspace/Modal";
import { day, rupees, statusOf, sum } from "@/lib/figures";
import { download, escapeHtml, printHtml, tableHtml } from "@/lib/print";
import { linesOf } from "@/lib/sheets";
import type { Entry, Project } from "@/types/workspace";

const GST = 0.18;
const CELL = "border border-[#d5def5] p-2";

/**
 * An invoice or an expense as a worked sheet.
 * An invoice's amount is before GST, which is added. An expense's amount is what was paid, so GST is taken out of it.
 */
export function Statement({ entry, project, onClose }: { entry: Entry; project?: Project; onClose: () => void }) {
  const invoice = entry.kind === "invoice";
  const { data } = entry;
  const amount = Number(data.amount);
  const net = invoice ? amount : Math.round(amount / (1 + GST));
  const lines = linesOf((data as Record<string, unknown>).lines, net, invoice ? `Professional services – ${project?.name ?? ""}` : String(data.title));
  const subtotal = sum(lines, (l) => l.qty * l.rate);
  const tax = invoice ? Math.round(subtotal * GST) : amount - subtotal;
  const total = subtotal + tax;
  const title = String(invoice ? `Invoice ${data.number}` : data.title);
  const facts = invoice
    ? [["From", "Wazeer"], ["Bill to", project?.client ?? "—"], ["Project", `${project?.name ?? "—"} (${project?.code ?? ""})`], ["Issued", day(String(data.issued))], ["Due", day(String(data.due))]]
    : [["Vendor", String(data.vendor)], ["Category", String(data.category)], ["Project", `${project?.name ?? "—"} (${project?.code ?? ""})`], ["Date", day(String(data.date))]];
  const head = ["#", "Description", "Quantity", "Unit", "Rate (₹)", "Amount (₹)"];
  const rows = lines.map((l, i) => [i + 1, l.item, l.qty, l.unit, Math.round(l.rate), Math.round(l.qty * l.rate)]);
  const sums = [["Subtotal", "Sum of the amounts", subtotal], ["GST @ 18%", invoice ? "Subtotal × 18%" : "Included in the amount paid", tax], [invoice ? "Total payable" : "Total paid", "Subtotal + GST", total]] as const;

  const print = () => printHtml(title, `<h1>${escapeHtml(title)}</h1>${tableHtml(["Detail", ""], facts)}${tableHtml(head, rows)}${tableHtml(["", "Working", "Amount"], sums.map(([a, b, c]) => [a, b, rupees(c)]))}`);
  const csv = () => download(`${title}.csv`, [head, ...rows, ...sums.map(([a, , c]) => ["", a, "", "", "", c])].map((r) => r.map((v) => `"${String(v).replace(/^[=+@]/, "'$&").replaceAll('"', '""')}"`).join(",")).join("\r\n"), "text/csv");

  return (
    <Modal title={title} onClose={onClose}
      actions={<>
        <button type="button" onClick={csv} className={SECONDARY}><Download size={16} aria-hidden /> CSV</button>
        <button type="button" onClick={print} className={SECONDARY}><Printer size={16} aria-hidden /> Print / PDF</button>
      </>}>
      <div className="flex flex-col gap-3 text-[13px] font-medium">
        <div className="flex items-start justify-between gap-3">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            {facts.map(([k, v]) => <div key={k} className="contents"><dt className="font-bold">{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <StatusPill status={statusOf(entry)} />
        </div>
        <table aria-label={`${title} breakdown`} className="w-full border-collapse">
          <thead className="bg-[#eef3fe]"><tr>{head.map((h) => <th key={h} scope="col" className={`${CELL} text-left font-bold`}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>{row.map((c, i) => <td key={i} className={`${CELL} ${i >= 2 && i !== 3 ? "text-right tabular-nums" : ""}`}>{typeof c === "number" && i >= 4 ? rupees(c) : c}</td>)}</tr>
            ))}
            {sums.map(([label, working, value]) => (
              <tr key={label} className="bg-[#f8faff] font-bold">
                <td colSpan={3} className={`${CELL} text-right`}>{label}</td>
                <td colSpan={2} className={`${CELL} font-medium`}>{working}</td>
                <td className={`${CELL} text-right tabular-nums`}>{rupees(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
