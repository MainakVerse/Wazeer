import { cookies } from "next/headers";
import { serverError } from "@/lib/server/api";
import { sessionUser } from "@/lib/server/session";

export async function GET() {
  await cookies(); // outside try: tells Next this response is per-request
  try {
    return Response.json({ user: await sessionUser() }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return serverError("me", error);
  }
}
