import { INTAKE_SOURCES, type IntakeSource } from "@/lib/intake-sources";
import { fail } from "@/lib/server/api";
import { loadClient } from "@/lib/server/clients";
import { transaction } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";
import type { IntakeData } from "@/types/intake";

/** The research to choose from. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "intake", async () => {
    const client = await loadClient((await context.params).id);
    return client ? Response.json({ client }) : fail("That client no longer exists.", 404);
  });
}

/** Opens the client's one intake. Asking again returns the same one. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "intake", async (user, body) => {
    const client = await loadClient((await context.params).id);
    if (!client) return fail("That client no longer exists.", 404);
    if (client.intakeId) return Response.json({ id: client.intakeId });

    const sources = INTAKE_SOURCES.map(([key]) => key).filter((key) => Array.isArray(body.sources) && body.sources.includes(key));
    if (!sources.length) return fail("Choose at least one part of the research.", 400);
    const chosen = (key: IntakeSource) => sources.includes(key);

    const title = client.engagement || `${client.name} engagement`;
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const data: IntakeData = {
      savedAt: today,
      sources,
      meetings: [],
      form: {
        problem: chosen("problems") ? client.problems.join(" ") : "",
        outcome: "",
        stakeholders: chosen("contacts") ? client.contacts.map((c) => c.role).filter(Boolean) : [],
        scope: "",
        constraints: "",
        budget: "",
        timeline: "",
        questions: [...(chosen("questions") ? client.questions : []), ...(chosen("questionnaire") ? client.questionnaire.filter((q) => !q.done).map((q) => q.text) : [])].map((q) => `• ${q}`).join("\n"),
        nextStep: "Schedule discovery call",
        owner: user.name,
        due: new Date(now.getTime() + 10 * 864e5).toISOString().slice(0, 10),
      },
      signals: [],
      attachments: (chosen("files") ? client.files : []).map((f) => ({ name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB` })),
      activity: [{ text: "Intake started from client research", author: user.name, date: today }],
    };

    const id = await transaction(async (run) => {
      const [row] = await run<{ id: number }>(
        `INSERT INTO intakes (client_id, title, service, source, owner, priority, status, estimate, received)
         VALUES ($1, $2, $3, 'Outreach', $4, 'Medium', 'New', 0, $5) ON CONFLICT (client_id) DO NOTHING RETURNING id`,
        [client.id, title, client.sector || "Consulting", user.name, today],
      );
      if (row) {
        await run("INSERT INTO intake_details (intake_id, data) VALUES ($1, $2)", [row.id, data]);
        return row.id;
      }
      // Someone else started it a moment ago.
      return (await run<{ id: number }>("SELECT id FROM intakes WHERE client_id = $1", [client.id]))[0].id;
    });
    await audit(user, `Started intake: ${client.name}`);
    return Response.json({ id });
  });
}
