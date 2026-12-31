/* The records with nested contents: budgets, legal drafts and the line items of invoices and expenses. */
import type { Entry } from "@/types/workspace";

export type BudgetLine = { phase: string; item: string; category: string; qty: string; unit: string; rate: string };
export type Budget = { title: string; scope: string; lines: BudgetLine[]; contingency: number; overhead: number; margin: number; gst: number; updated?: string };
export type Draft = { title: string; template: string; body: string; status: "Draft" | "Final"; updated?: string };
export type Line = { item: string; qty: number; unit: string; rate: number };

export const CATEGORIES = ["People", "Cloud", "Software", "Travel", "Subcontractor", "Other"] as const;

export const contents = <T,>(entry: Entry) => entry.data as unknown as T;

/** The stored line items, or one line for the whole amount. A difference from the amount gets its own line. */
export function linesOf(stored: unknown, total: number, fallback: string): Line[] {
  const lines = Array.isArray(stored) ? (stored as Line[]) : [];
  if (!lines.length) return [{ item: fallback, qty: 1, unit: "lot", rate: total }];
  const gap = total - lines.reduce((t, l) => t + l.qty * l.rate, 0);
  return Math.abs(gap) >= 1 ? [...lines, { item: "Adjustment", qty: 1, unit: "lot", rate: gap }] : lines;
}

/**
 * A cell is a number or a formula: `=12*8+40`, `=R1*0.1` (R1 is the amount of row 1; only earlier rows).
 * Parsed here rather than with eval. NaN when it cannot be read.
 */
export function evaluate(cell: string, amounts: readonly number[] = []): number {
  const text = cell.trim().replace(/^=/, "").replace(/[,\s]/g, "").toUpperCase();
  if (!text) return 0;
  const tokens = text.match(/R\d+|\d+(\.\d+)?|\.\d+|[-+*/()%]/g) ?? [];
  if (tokens.join("") !== text) return NaN;
  let at = 0;
  const factor = (): number => {
    const t = tokens[at++];
    if (t === "-") return -factor();
    let value: number;
    if (t === "(") {
      value = expression();
      if (tokens[at++] !== ")") return NaN;
    } else if (t?.startsWith("R")) value = amounts[Number(t.slice(1)) - 1] ?? NaN;
    else value = Number(t);
    while (tokens[at] === "%") { at++; value /= 100; }
    return value;
  };
  const term = () => {
    let value = factor();
    while (tokens[at] === "*" || tokens[at] === "/") value = tokens[at++] === "*" ? value * factor() : value / factor();
    return value;
  };
  function expression(): number {
    let value = term();
    while (tokens[at] === "+" || tokens[at] === "-") value = tokens[at++] === "+" ? value + term() : value - term();
    return value;
  }
  const result = expression();
  return at === tokens.length && Number.isFinite(result) ? result : NaN;
}

/** Contingency and overhead are on cost, margin is a share of the price, GST is on the price. */
export function totals(budget: Budget) {
  const amounts: number[] = [];
  for (const line of budget.lines) amounts.push(evaluate(line.qty, amounts) * evaluate(line.rate, amounts));
  const direct = amounts.reduce((t, a) => t + (Number.isFinite(a) ? a : 0), 0);
  const contingency = (direct * budget.contingency) / 100;
  const overhead = ((direct + contingency) * budget.overhead) / 100;
  const cost = direct + contingency + overhead;
  const price = budget.margin < 100 ? cost / (1 - budget.margin / 100) : cost;
  const gst = (price * budget.gst) / 100;
  return { amounts, direct, contingency, overhead, cost, margin: price - cost, price, gst, total: price + gst };
}
