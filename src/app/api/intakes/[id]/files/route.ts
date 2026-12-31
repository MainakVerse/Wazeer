import { after } from "next/server";
import { fail } from "@/lib/server/api";
import { isId } from "@/lib/server/clients";
import { query, transaction } from "@/lib/server/db";
import { runJob } from "@/lib/server/jobs";
import { allow } from "@/lib/server/redis";
import { audit, signedIn } from "@/lib/server/workspace";

export const maxDuration = 300;

/** Vercel refuses request bodies over 4.5 MB; OpenAI takes up to 25 MB. */
const LIMIT = (process.env.VERCEL ? 4 : 25) * 1024 * 1024;
const TYPES = /\.(flac|mp3|mp4|mpeg|mpga|m4a|ogg|wav|webm|txt|md|vtt|srt)$/i;

/** Keeps a recording or a transcript file, and starts reading it. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return signedIn(request, "recordings", async (user) => {
    const { id } = await context.params;
    if (!isId(id) || !(await query("SELECT 1 FROM intakes WHERE id = $1", [Number(id)])).length) return fail("That intake no longer exists.", 404);
    const tooLarge = () => fail(`Files can be up to ${LIMIT / 1024 / 1024} MB.`, 413);
    if (Number(request.headers.get("content-length")) > LIMIT + 10_000) return tooLarge();
    const file = (await request.formData().catch(() => null))?.get("file");
    if (!(file instanceof File) || !file.size) return fail("Choose a file.", 400);
    if (file.size > LIMIT) return tooLarge();
    if (!TYPES.test(file.name)) return fail("Add audio, video, or a .txt, .md, .vtt or .srt transcript.", 400);
    if (!(await allow(`ai:${user.id}`, 20, 60 * 60))) return fail("AI limit reached (20 an hour). Try again later.", 429);

    const name = file.name.slice(0, 200);
    const content = Buffer.from(await file.arrayBuffer());
    const job = await transaction(async (run) => {
      const [kept] = await run<{ id: number }>(
        "INSERT INTO intake_files (intake_id, name, mime, size, author, content) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
        [Number(id), name, file.type || "application/octet-stream", file.size, user.name, content],
      );
      const [row] = await run<{ id: number }>("INSERT INTO jobs (user_id, intake_id, type, data) VALUES ($1, $2, 'transcribe', $3) RETURNING id", [user.id, Number(id), { fileId: kept.id }]);
      return row.id;
    });
    after(() => runJob(job));
    await audit(user, `Added meeting file: ${name}`);
    return Response.json({ id: job });
  });
}
