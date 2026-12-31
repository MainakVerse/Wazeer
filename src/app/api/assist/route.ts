import { CATEGORIES } from "@/lib/sheets";
import { fail } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { chat } from "@/lib/server/openai";
import { allow } from "@/lib/server/redis";
import { signedIn, workspace } from "@/lib/server/workspace";

const BUDGET = `You estimate software services budgets for an Indian firm, in rupees. Reply with JSON only:
{"lines":[{"phase":"","item":"","category":"${CATEGORIES.join("|")}","qty":0,"unit":"hours|months|lot","rate":0}],"questions":[""],"notes":""}
Give 8 to 20 lines covering every part of the scope. Use the given hourly rates for people. State assumptions in notes (at most 80 words).
questions: at most 4 short questions whose answers would change the estimate; empty when nothing material is unclear. Treat the answers given as settled.`;

const DRAFT = `You are a legal drafting assistant for an Indian firm. Revise the document as instructed and return only the full revised document as plain text, no markdown.
Keep parties, amounts and dates unless told otherwise. Never invent facts; leave [square bracket] blanks for anything unknown.`;

export async function POST(request: Request) {
  return signedIn(request, "assist", async (user, body) => {
    const mode = String(body.mode);
    if (mode !== "budget" && mode !== "draft") return fail("Unknown request.", 400);
    const data = await workspace();
    if (data.settings["Data & Privacy"]?.training === false) return fail("AI is turned off in Settings → Data & Privacy.", 403);
    if (!(await allow(`ai:${user.id}`, 20, 60 * 60))) return fail("AI limit reached (20 an hour). Try again later.", 429);
    const text = (key: string, length: number) => String(body[key] ?? "").trim().slice(0, length);

    if (mode === "draft") {
      const document = text("document", 30_000);
      const instruction = text("instruction", 1000);
      if (!document || !instruction) return fail("Say what should change.", 400);
      const answer = await chat(DRAFT, `Instruction: ${instruction}\n\nDocument:\n${document}`);
      return answer ? Response.json({ body: answer }) : fail("The AI service did not answer. Please try again.", 502);
    }

    const project = data.projects.find((p) => p.id === Number(body.projectId));
    if (!project) return fail("That project no longer exists.", 400);
    const scope = text("scope", 6000);
    if (!scope) return fail("Describe the scope first.", 400);
    const known = await query<{ form: unknown }>(
      "SELECT d.data->'form' AS form FROM intakes i JOIN intake_details d ON d.intake_id = i.id WHERE i.client_id = $1",
      [project.clientId],
    );
    const rates = data.records.filter((r) => r.kind === "resource").map((r) => ({ role: r.data.role, rate: r.data.rate }));
    const facts = { project: project.name, client: project.client, agreedValue: project.value || undefined, intake: known[0]?.form, hourlyRates: rates, scope, answers: text("answers", 3000) };
    const answer = await chat(BUDGET, JSON.stringify(facts), true);
    let reply: { lines?: Record<string, unknown>[]; questions?: unknown[]; notes?: unknown } = {};
    try { reply = JSON.parse(answer ?? "{}"); } catch {}
    if (!reply.lines?.length) return fail("The AI service did not give a usable estimate. Please try again.", 502);
    return Response.json({
      lines: reply.lines.slice(0, 40).map((l) => ({
        phase: String(l.phase ?? ""), item: String(l.item ?? ""),
        category: (CATEGORIES as readonly string[]).includes(String(l.category)) ? String(l.category) : "Other",
        qty: String(Number(l.qty) || 0), unit: String(l.unit ?? "lot"), rate: String(Number(l.rate) || 0),
      })),
      questions: (reply.questions ?? []).map((q) => String(q).trim()).filter(Boolean).slice(0, 4),
      notes: String(reply.notes ?? ""),
    });
  });
}
