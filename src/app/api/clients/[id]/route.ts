import { randomUUID } from "node:crypto";
import { fail } from "@/lib/server/api";
import { isId, loadClient } from "@/lib/server/clients";
import { transaction } from "@/lib/server/db";
import { allow } from "@/lib/server/redis";
import { moreQuestions, researchSection, webUrl } from "@/lib/server/research";
import { signedIn } from "@/lib/server/workspace";
import { LISTS, QUESTION_GROUPS, SECTIONS, type ClientResearchData, type QuestionGroup, type SectionKey } from "@/types/client";

export const maxDuration = 200;

type Change = (data: ClientResearchData) => void;

const without = <T>(list: T[], item: T) => list.filter((x) => x !== item);
const toggle = <T>(list: T[], item: T) => (list.includes(item) ? without(list, item) : [...list, item]);

function setSection(data: ClientResearchData, key: SectionKey, lines: string[]) {
  if (LISTS.includes(key)) data[key as "developments"] = lines;
  else data[key as "overview"] = lines.join(" ");
  data.approved = without(data.approved, key);
}

/** One change to a client's page. Anything slow is done first, so the row is locked only to write. */
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "clients", async (user, body) => {
    const { id } = await context.params;
    const client = isId(id) && (await loadClient(id));
    if (!client) return fail("That client no longer exists.", 404);

    const field = (key: string, max = 200) => String(body[key] ?? "").trim().slice(0, max);
    const section = field("section") as SectionKey;
    const item = field("item", 2000);
    const action = field("action");
    const today = new Date().toISOString().slice(0, 10);

    const slow = action === "regenerate" || action === "ai-questions";
    if (slow && !(await allow(`ai:${user.id}`, 20, 60 * 60))) return fail("AI limit reached (20 an hour). Try again later.", 429);
    if (["approve", "edit-section", "clear", "regenerate"].includes(action) && !SECTIONS.includes(section)) return fail("Unknown section.", 400);

    let change: Change;
    try {
      switch (action) {
        case "review":
          change = (d) => { d.reviewed = !d.reviewed; };
          break;
        case "approve":
          change = (d) => { d.approved = toggle(d.approved, section); };
          break;
        case "edit-section": {
          const lines = field("text", 4000).split("\n").map((l) => l.replace(/^•\s*/, "").trim()).filter(Boolean);
          change = (d) => setSection(d, section, lines);
          break;
        }
        case "clear":
          change = (d) => {
            setSection(d, section, []);
            d.assumptions = without(d.assumptions, section);
            d.sources = d.sources.map((s) => (s.section === section ? { ...s, section: undefined } : s));
          };
          break;
        case "regenerate": {
          const lines = await researchSection(client.name, section, LISTS.includes(section), client.brief);
          if (!lines.length) return fail("Nothing new was found.", 502);
          change = (d) => setSection(d, section, lines);
          break;
        }
        case "add-contact": {
          const contact = { name: field("name"), role: field("role") };
          if (!contact.role) return fail("Enter the contact's role.", 400);
          change = (d) => { d.contacts.push(contact); };
          break;
        }
        case "remove-contact":
          change = (d) => { d.contacts = d.contacts.filter((c) => `${c.name}|${c.role}` !== item); };
          break;
        case "add-source": {
          const source = { title: field("title"), url: webUrl(field("url", 500)), date: field("date") };
          if (!source.title || !source.url) return fail("Enter a title and a web link.", 400);
          change = (d) => { d.sources.push(source); };
          break;
        }
        case "remove-source":
          change = (d) => { d.sources = d.sources.filter((s) => s.url !== item); };
          break;
        case "add-note":
        case "edit-note": {
          const note = { title: field("title"), text: field("text", 5000) };
          if (!note.title || !note.text) return fail("Enter a title and the note.", 400);
          change = action === "add-note"
            ? (d) => { d.notes.unshift({ id: randomUUID(), ...note, author: user.name, date: today }); }
            : (d) => { d.notes = d.notes.map((n) => (n.id === item ? { ...n, ...note, author: user.name, date: today } : n)); };
          break;
        }
        case "remove-note":
          change = (d) => { d.notes = d.notes.filter((n) => n.id !== item); };
          break;
        case "add-question": {
          const text = field("text", 500);
          const group = field("group") as QuestionGroup;
          if (!text || !QUESTION_GROUPS.includes(group)) return fail("Type the question.", 400);
          change = (d) => { d.questionnaire.push({ id: randomUUID(), group, text, done: false, origin: "Added" }); };
          break;
        }
        case "tick":
          change = (d) => { d.questionnaire = d.questionnaire.map((q) => (q.id === item ? { ...q, done: body.done === true } : q)); };
          break;
        case "remove-question":
          change = (d) => { d.questionnaire = d.questionnaire.filter((q) => q.id !== item); };
          break;
        case "ai-questions": {
          const about = field("context", 2000);
          if (!about) return fail("Give the AI some context first.", 400);
          const added = await moreQuestions(client, about);
          change = (d) => { d.questionnaire.push(...added); };
          break;
        }
        default:
          return fail("Unknown change.", 400);
      }
    } catch (error) {
      console.error("[clients]", error);
      return fail("The AI service did not answer. Please try again.", 502);
    }

    await transaction(async (run) => {
      const [row] = await run<{ data: ClientResearchData }>("SELECT data FROM client_research WHERE client_id = $1 FOR UPDATE", [client.id]);
      if (!row) return;
      change(row.data);
      row.data.updatedAt = today;
      row.data.updatedBy = user.name;
      await run("UPDATE client_research SET data = $2 WHERE client_id = $1", [client.id, row.data]);
    });
    return Response.json({ ok: true });
  });
}
