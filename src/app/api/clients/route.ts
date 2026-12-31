import { clientLogo } from "@/lib/logo";
import { fail } from "@/lib/server/api";
import { query, transaction } from "@/lib/server/db";
import { allow } from "@/lib/server/redis";
import { research, webUrl } from "@/lib/server/research";
import { audit, signedIn } from "@/lib/server/workspace";
import type { ClientResearchData } from "@/types/client";

// A web search with drafting can take a couple of minutes.
export const maxDuration = 200;

/** Adds a client and researches it on the web. Only the name is required. */
export async function POST(request: Request) {
  return signedIn(request, "clients", async (user, body) => {
    const field = (key: string, max = 100) => String(body[key] ?? "").trim().slice(0, max);
    const name = field("name");
    if (!name) return fail("Enter the client's name.", 400);
    const brief = { details: field("details", 1000), industry: field("industry"), city: field("city"), source: field("source"), url: webUrl(field("url", 300)) };
    const taken = await query("SELECT 1 FROM clients WHERE lower(name) = lower($1)", [name]);
    if (taken.length) return fail("That client is already in Client Research.", 409);
    if (!(await allow(`ai:${user.id}`, 20, 60 * 60))) return fail("AI limit reached (20 an hour). Try again later.", 429);

    let found;
    try {
      found = await research(name, brief);
    } catch (error) {
      console.error("[clients]", error);
      return fail("The web research did not finish. Please try again.", 502);
    }
    const { industry, city, ...drafted } = found;
    const today = new Date().toISOString().slice(0, 10);
    const data: ClientResearchData = {
      ...drafted,
      sector: industry,
      reviewed: false,
      updatedAt: today,
      updatedBy: user.name,
      brief,
      approved: [],
      assumptions: ["problems"],
      notes: [],
    };
    const logo = await clientLogo(name, data.website);
    const id = await transaction(async (run) => {
      const [row] = await run<{ id: number }>(
        `INSERT INTO clients (name, industry, city, contact_name, contact_email, status, annual_value, last_contacted, logo)
         VALUES ($1, $2, $3, $4, '', 'Prospect', 0, $5, $6) ON CONFLICT (name) DO NOTHING RETURNING id`,
        [name, industry, city, data.contacts[0]?.name ?? "", today, logo],
      );
      if (row) await run("INSERT INTO client_research (client_id, data) VALUES ($1, $2)", [row.id, data]);
      return row?.id;
    });
    if (!id) return fail("That client is already in Client Research.", 409);
    await audit(user, `Researched client: ${name}`);
    return Response.json({ id });
  });
}
