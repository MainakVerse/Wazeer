import { finances, forecast, legal, statusOf, costOf, today } from "@/lib/figures";
import { fail } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { allow } from "@/lib/server/redis";
import { audit, signedIn, workspace } from "@/lib/server/workspace";
import type { Workspace } from "@/types/workspace";

const SCOPES = {
  finance: "a finance review: margin, billing, receivables, cost drivers and what to do next",
  forecast: "a forecast review: expected billing and cost, projects likely to lose margin, and actions",
  legal: "a legal and compliance review: overdue and upcoming obligations, expiring contracts, disputes, IP gaps and actions",
} as const;

/** The workspace as compact facts, with what Client Research and Intake know about each project. */
async function facts(scope: keyof typeof SCOPES, { projects, records }: Workspace) {
  const context = await query<{ clientId: number; sector: string; need: string }>(
    `SELECT i.client_id AS "clientId", r.data->>'sector' AS sector, d.data->'form'->>'problem' AS need
       FROM intakes i JOIN client_research r ON r.client_id = i.client_id JOIN intake_details d ON d.intake_id = i.id
      WHERE i.client_id = ANY($1)`,
    [projects.map((p) => p.clientId)],
  );
  const name = (id: number | null) => projects.find((p) => p.id === id)?.name;
  const of = (...kinds: string[]) => records.filter((r) => kinds.includes(r.kind)).map((r) => ({ project: name(r.projectId), ...r.data, status: statusOf(r) }));
  return {
    today: today(),
    projects: projects.map((p) => {
      const known = context.find((c) => c.clientId === p.clientId);
      return { name: p.name, client: p.client, sector: known?.sector, clientNeed: known?.need, value: p.value, status: p.status, ...finances(p, records), legalStatus: legal(p, records).status };
    }),
    ...(scope === "legal"
      ? { contracts: of("contract"), compliance: of("compliance"), disputes: of("dispute"), ipAssets: of("asset") }
      : {
          unpaidInvoices: of("invoice").filter((i) => i.status !== "Paid"),
          costByCategory: Object.entries(Object.groupBy(records.filter((r) => r.kind === "expense" || r.kind === "resource"), (r) => String(r.data.category ?? "People")))
            .map(([category, list]) => ({ category, total: list!.reduce((t, r) => t + costOf(r), 0) })),
          ...(scope === "forecast" ? { forecast: forecast(projects, records).rows.map(({ project, ...rest }) => ({ name: project.name, ...rest })) } : {}),
        }),
  };
}

export async function POST(request: Request) {
  return signedIn(request, "ai", async (user, body) => {
    const scope = String(body.scope) as keyof typeof SCOPES;
    if (!Object.hasOwn(SCOPES, scope)) return fail("Unknown report.", 400);
    const question = String(body.question ?? "").trim().slice(0, 500);
    const data = await workspace();
    if (data.settings["Data & Privacy"]?.training === false) return fail("AI reports are turned off in Settings → Data & Privacy.", 403);
    if (!(await allow(`ai:${user.id}`, 20, 60 * 60))) return fail("AI limit reached (20 an hour). Try again later.", 429);

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${env("OPENAI_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
        max_completion_tokens: 2000,
        messages: [
          { role: "system", content: "You advise an Indian software services firm. Use only the facts given and never invent numbers. Write plain text, no markdown symbols: short headings on their own line and lines starting with •. Amounts in ₹ lakh or crore. At most 250 words." },
          { role: "user", content: `${question ? `Answer this question: ${question}` : `Write ${SCOPES[scope]}.`}\n\nFacts:\n${JSON.stringify(await facts(scope, data))}` },
        ],
      }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) {
      console.error("[ai]", response.status, await response.text());
      return fail("The AI service did not answer. Please try again.", 502);
    }
    const text = ((await response.json()) as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content?.trim();
    if (!text) return fail("The AI service returned an empty answer. Please try again.", 502);

    const title = question || `${scope[0].toUpperCase()}${scope.slice(1)} review`;
    await query("INSERT INTO records (kind, data) VALUES ('report', $1)", [{ title, scope, body: text, actor: user.name, at: new Date().toISOString() }]);
    await audit(user, `Generated AI report: ${title}`);
    return Response.json({ ok: true });
  });
}
