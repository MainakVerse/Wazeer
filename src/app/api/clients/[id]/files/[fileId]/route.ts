import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";

type Context = { params: Promise<{ id: string; fileId: string }> };

/** Always a download, never shown in the browser, so an uploaded page cannot run here. */
export async function GET(request: Request, context: Context) {
  return signedIn(request, "files", async () => {
    const { id, fileId } = await context.params;
    const [file] = isId(id) && isId(fileId)
      ? await query<{ name: string; content: Buffer }>("SELECT name, content FROM client_files WHERE id = $1 AND client_id = $2", [Number(fileId), Number(id)])
      : [];
    if (!file) return fail("That file no longer exists.", 404);
    return new Response(new Uint8Array(file.content), {
      headers: {
        "content-type": "application/octet-stream",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "x-content-type-options": "nosniff",
      },
    });
  });
}

export async function DELETE(request: Request, context: Context) {
  return signedIn(request, "files", async (user) => {
    const { id, fileId } = await context.params;
    const [gone] = isId(id) && isId(fileId)
      ? await query<{ name: string }>("DELETE FROM client_files WHERE id = $1 AND client_id = $2 RETURNING name", [Number(fileId), Number(id)])
      : [];
    if (!gone) return fail("That file no longer exists.", 404);
    await audit(user, `Removed file: ${gone.name}`);
    return Response.json({ ok: true });
  });
}
