import { randomBytes, randomUUID } from "node:crypto";
import { APPROVAL_METHODS, blockers, DOC_KINDS, PRIORITIES, STEPS, TEXT_FIELDS, type DiscoveryData, type DocKind, type Fields, type Step, type Version } from "@/lib/discovery";
import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query, transaction } from "@/lib/server/db";
import { draft, ensureDiscovery, suggest, tokenHash, versionsSql } from "@/lib/server/discovery";
import { allow } from "@/lib/server/redis";
import { audit, signedIn } from "@/lib/server/workspace";
import type { User } from "@/types/user";

export const maxDuration = 300;

/** A rule that was not met, reported to the user as it stands. */
class Refused extends Error {}

const cut = (value: unknown, length: number) => (typeof value === "string" ? value.slice(0, length) : "");
const items = (value: unknown) => (Array.isArray(value) ? value.slice(0, 200) : []) as Record<string, unknown>[];

/** Only known fields, of known shapes, are kept. */
function changes(input: unknown) {
  const given = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: Partial<Fields> = {};
  for (const field of TEXT_FIELDS) if (typeof given[field] === "string") out[field] = cut(given[field], 10_000);
  if (out.due && !/^\d{4}-\d{2}-\d{2}$/.test(out.due)) out.due = "";
  if (given.contacts) out.contacts = items(given.contacts).map((c) => ({ name: cut(c?.name, 200), role: cut(c?.role, 200) })).filter((c) => c.name || c.role);
  if (given.requirements) {
    out.requirements = items(given.requirements)
      .map((r) => ({ id: cut(r?.id, 40), text: cut(r?.text, 2000), priority: PRIORITIES.find((p) => p === r?.priority) ?? "unknown", source: cut(r?.source, 200) }))
      .filter((r) => r.text.trim());
  }
  return out;
}

/**
 * Makes one change while the row is locked, so that a rule checked here still holds when the change is saved.
 */
async function locked(id: number, work: (data: DiscoveryData, run: typeof query) => Promise<void>) {
  await transaction(async (run) => {
    const [row] = await run<{ data: DiscoveryData }>("SELECT data FROM discoveries WHERE intake_id = $1 FOR UPDATE", [id]);
    if (!row) throw new Refused("That discovery no longer exists.");
    await work(row.data, run);
    await run("UPDATE discoveries SET data = $2 WHERE intake_id = $1", [id, row.data]);
    await run("UPDATE intake_details SET data = data || jsonb_build_object('savedAt', to_char(now(), 'YYYY-MM-DD')) WHERE intake_id = $1", [id]);
  });
}

/** Any change of the text makes it a draft again, without the approvals of the copy before. */
function rewrite(data: DiscoveryData, kind: DocKind, content: string) {
  const doc = data.docs[kind];
  if (content !== doc.content) data.docs[kind] = { ...doc, content, status: "draft", rev: doc.rev + 1 };
}

/** The document the user was looking at, so that nothing unseen is approved or shared. */
function seen(data: DiscoveryData, kind: DocKind, rev: unknown) {
  const doc = data.docs[kind];
  if (doc.rev !== rev) throw new Refused("The document has changed. Reload the page and check it again.");
  return doc;
}

/** Why AI cannot be used right now, if it cannot. */
async function refuseAi(user: User) {
  const [setting] = await query<{ training: boolean | null }>("SELECT (data->>'training')::boolean AS training FROM settings WHERE key = 'Data & Privacy'", []);
  if (setting?.training === false) return fail("AI is turned off in Settings → Data & Privacy.", 403);
  if (!(await allow(`ai:${user.id}`, 20, 60 * 60))) return fail("AI limit reached (20 an hour). Try again later.", 429);
}

async function act(user: User, id: number, body: Record<string, unknown>): Promise<Response> {
  const kind = DOC_KINDS.find(([k]) => k === body.kind)?.[0];
  switch (body.action) {
    case "save":
      await locked(id, async (data) => void Object.assign(data.fields, changes(body.fields)));
      break;
    case "draft": {
      if (!kind) break;
      const refused = await refuseAi(user);
      if (refused) return refused;
      const [row] = await query<{ data: DiscoveryData; title: string; client: string }>(
        "SELECT x.data, i.title, c.name AS client FROM discoveries x JOIN intakes i ON i.id = x.intake_id JOIN clients c ON c.id = i.client_id WHERE x.intake_id = $1",
        [id],
      );
      const before = row.data.docs[kind].rev;
      // Written outside the lock: it can take a minute.
      const content = await draft(kind, id, row.title, row.client, row.data.fields);
      await locked(id, async (data) => {
        seen(data, kind, before);
        rewrite(data, kind, content);
      });
      await audit(user, `Drafted a ${kind} with AI`);
      return Response.json({ ok: true });
    }
    case "suggest": {
      const step = Object.keys(STEPS).find((s) => s === body.step) as Step | undefined;
      if (!step) break;
      const refused = await refuseAi(user);
      if (refused) return refused;
      const [row] = await query<{ data: DiscoveryData }>("SELECT data FROM discoveries WHERE intake_id = $1", [id]);
      const found = changes(await suggest(step, id, row.data.fields));
      if (found.requirements) found.requirements = found.requirements.map((r) => ({ ...r, id: randomUUID() }));
      return Response.json({ fields: found });
    }
    case "edit":
      if (!kind || typeof body.content !== "string" || body.content.length > 100_000) return fail("The text can be up to 100,000 characters.", 400);
      await locked(id, async (data) => {
        seen(data, kind, body.rev);
        rewrite(data, kind, body.content as string);
      });
      break;
    case "approve":
      if (!kind) break;
      await locked(id, async (data, run) => {
        const doc = seen(data, kind, body.rev);
        if (doc.status !== "draft" || !doc.content.trim()) throw new Refused("There is no draft to approve.");
        data.docs[kind] = { ...doc, status: "approved", version: doc.version + 1 };
        await run("INSERT INTO discovery_versions (intake_id, kind, version, content, approved_by) VALUES ($1, $2, $3, $4, $5)", [id, kind, doc.version + 1, doc.content, user.name]);
      });
      await audit(user, `Approved the ${kind}`);
      break;
    case "share":
      if (!kind) break;
      await locked(id, async (data, run) => {
        const doc = seen(data, kind, body.rev);
        if (doc.status !== "approved") throw new Refused("Approve the document before sharing it.");
        data.docs[kind] = { ...doc, status: "shared" };
        await run("UPDATE discovery_versions SET shared_at = now() WHERE intake_id = $1 AND kind = $2 AND version = $3", [id, kind, doc.version]);
      });
      await audit(user, `Shared the ${kind}`);
      break;
    case "clientApproval": {
      const approver = cut(body.approver, 200).trim();
      const method = APPROVAL_METHODS.find((m) => m === body.method);
      const date = cut(body.date, 10);
      const real = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date);
      // A day ahead is allowed for time zones east of UTC.
      if (!approver || !method || !real || date > new Date(Date.now() + 864e5).toISOString().slice(0, 10)) return fail("Give the approver, a date that is not in the future, and the method.", 400);
      await locked(id, async (data, run) => {
        const doc = seen(data, "sow", body.rev);
        if (doc.status !== "shared") throw new Refused("Share the statement of work before recording the client's approval.");
        const saved = await run(
          `UPDATE discovery_versions SET client_approver = $3, client_date = $4, client_method = $5
            WHERE intake_id = $1 AND kind = 'sow' AND version = $2 AND client_approver IS NULL RETURNING version`,
          [id, doc.version, approver, date, method],
        );
        if (!saved.length) throw new Refused("This version's approval is already recorded.");
      });
      await audit(user, "Recorded the client's approval of the statement of work");
      break;
    }
    case "build":
      await locked(id, async (data, run) => {
        if (data.stage === "Build") throw new Refused("This engagement is already in Build.");
        const missing = blockers(data, await run<Version>(versionsSql, [id]));
        if (missing.length) throw new Refused(`Not ready for Build: ${missing.join("; ")}.`);
        data.stage = "Build";
        await run(
          `INSERT INTO projects (code, name, client_id, value, status) SELECT 'PRJ-' || lpad(id::text, 4, '0'), title, client_id, estimate, 'In Progress'
             FROM intakes WHERE id = $1 ON CONFLICT (code) DO NOTHING`,
          [id],
        );
      });
      await audit(user, "Moved an engagement to Build");
      break;
    case "link": {
      const token = randomBytes(32).toString("base64url");
      // A new link replaces the old one. Only its hash is kept, so it is shown this once.
      await query("UPDATE discoveries SET portal_hash = $2 WHERE intake_id = $1", [id, tokenHash(token)]);
      await audit(user, "Created a client portal link");
      return Response.json({ path: `/portal/${token}` });
    }
    case "unlink":
      await query("UPDATE discoveries SET portal_hash = NULL WHERE intake_id = $1", [id]);
      await audit(user, "Turned off a client portal link");
      break;
    default:
      return fail("Unknown request.", 400);
  }
  return Response.json({ ok: true });
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "discovery", async (user, body) => {
    const { id } = await context.params;
    if (!isId(id)) return fail("That discovery no longer exists.", 404);
    await ensureDiscovery(Number(id));
    if (!(await query("SELECT 1 FROM discoveries WHERE intake_id = $1", [Number(id)])).length) return fail("That discovery no longer exists.", 404);
    try {
      return await act(user, Number(id), body);
    } catch (error) {
      if (error instanceof Refused) return fail(error.message, 409);
      throw error;
    }
  });
}
