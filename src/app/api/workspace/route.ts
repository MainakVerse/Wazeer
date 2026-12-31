import { signedIn, workspace } from "@/lib/server/workspace";

export async function GET(request: Request) {
  return signedIn(request, "workspace", async () => Response.json(await workspace()));
}
