import { documentOf } from "@/lib/documents";
import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query } from "@/lib/server/db";
import { signedIn } from "@/lib/server/workspace";

const TYPES = { pdf: "application/pdf", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", csv: "text/csv; charset=utf-8" };

/** Reads back a CSV this app wrote (every cell quoted), for documents saved before their source was. */
const table = (content: string) => {
  const [columns = [], ...rows] = content.replace(/^\uFEFF/, "").split("\r\n").map((line) => [...line.matchAll(/"((?:[^"]|"")*)"/g)].map((m) => m[1].replace(/""/g, '"')));
  return { columns, rows };
};

/** Downloads the file. `?view` opens it instead: a PDF as itself, the others as what they were rendered from. */
export async function GET(request: Request, context: { params: Promise<{ id: string; docId: string }> }) {
  return signedIn(request, "documents", async () => {
    const { id, docId } = await context.params;
    const [file] = isId(id) && isId(docId)
      ? await query<{ kind: string; client: string; content: Buffer; source: unknown }>(
          `SELECT d.kind, c.name AS client, d.content, d.source FROM intake_documents d JOIN intakes i ON i.id = d.intake_id JOIN clients c ON c.id = i.client_id
            WHERE d.id = $1 AND d.intake_id = $2 AND d.status = 'ready'`,
          [Number(docId), Number(id)],
        )
      : [];
    const doc = file && documentOf(file.kind);
    if (!doc) return fail("That document no longer exists.", 404);
    const view = new URL(request.url).searchParams.has("view");
    if (view && doc.format !== "pdf") return Response.json({ source: file.source ?? (doc.format === "csv" ? table(file.content.toString("utf8")) : null) });
    return new Response(new Uint8Array(file.content), {
      headers: {
        "content-type": TYPES[doc.format],
        "content-disposition": `${view ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(`${file.client} - ${doc.label}.${doc.format}`)}`,
        "x-content-type-options": "nosniff",
      },
    });
  });
}
