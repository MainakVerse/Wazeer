import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query } from "@/lib/server/db";
import { signedIn } from "@/lib/server/workspace";

/** Sent as a download, so an uploaded page can never run here. */
export async function GET(request: Request, context: { params: Promise<{ id: string; fileId: string }> }) {
  return signedIn(request, "recordings", async () => {
    const { id, fileId } = await context.params;
    const [file] = isId(id) && isId(fileId)
      ? await query<{ name: string; mime: string; content: Buffer }>("SELECT name, mime, content FROM intake_files WHERE id = $1 AND intake_id = $2", [Number(fileId), Number(id)])
      : [];
    if (!file) return fail("That file no longer exists.", 404);
    return new Response(new Uint8Array(file.content), {
      headers: {
        "content-type": /^(audio|video)\/[\w.+-]+/.test(file.mime) ? file.mime : "application/octet-stream",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        "x-content-type-options": "nosniff",
      },
    });
  });
}
