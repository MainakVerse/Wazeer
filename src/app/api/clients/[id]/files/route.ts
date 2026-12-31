import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";

/** Vercel refuses request bodies over 4.5 MB. */
const LIMIT = 4 * 1024 * 1024;

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "files", async (user) => {
    const { id } = await context.params;
    if (!isId(id) || !(await query("SELECT 1 FROM clients WHERE id = $1", [Number(id)])).length) return fail("That client no longer exists.", 404);
    if (Number(request.headers.get("content-length")) > LIMIT + 10_000) return fail("Files can be up to 4 MB.", 413);
    const file = (await request.formData().catch(() => null))?.get("file");
    if (!(file instanceof File) || !file.size) return fail("Choose a file.", 400);
    if (file.size > LIMIT) return fail("Files can be up to 4 MB.", 413);
    const name = file.name.slice(0, 200);
    await query("INSERT INTO client_files (client_id, name, size, author, content) VALUES ($1, $2, $3, $4, $5)", [Number(id), name, file.size, user.name, Buffer.from(await file.arrayBuffer())]);
    await audit(user, `Attached file: ${name}`);
    return Response.json({ ok: true });
  });
}
