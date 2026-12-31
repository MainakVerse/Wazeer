import { clientIp, fail, readFields, sameOrigin, serverError } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { verifyPassword } from "@/lib/server/password";
import { allow } from "@/lib/server/redis";
import { createSession } from "@/lib/server/session";
import type { User } from "@/types/user";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request refused.", 403);
  try {
    const input = await readFields(request, "email", "password");
    const email = input.email.trim().toLowerCase();
    const { password } = input;
    if (!email || !password || email.length > 254 || password.length > 128) return fail("Wrong email or password.", 401);

    const window = 15 * 60;
    if (!(await allow(`login:ip:${clientIp(request)}`, 30, window)) || !(await allow(`login:email:${email}`, 10, window))) {
      return fail("Too many attempts. Wait 15 minutes and try again.", 429);
    }

    const [row] = await query<User & { password_hash: string }>(
      "SELECT id, name, email, password_hash FROM users WHERE email = $1",
      [email],
    );
    if (!(await verifyPassword(password, row?.password_hash))) return fail("Wrong email or password.", 401);

    const user: User = { id: row.id, name: row.name, email: row.email };
    await createSession(user);
    return Response.json({ user });
  } catch (error) {
    return serverError("login", error);
  }
}
