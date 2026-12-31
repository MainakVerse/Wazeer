import { fail, sameOrigin, serverError } from "@/lib/server/api";
import { destroySession } from "@/lib/server/session";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request refused.", 403);
  try {
    await destroySession();
    return Response.json({ ok: true });
  } catch (error) {
    return serverError("logout", error);
  }
}
