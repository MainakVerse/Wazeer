import { clientIp, EMAIL, fail, readFields, sameOrigin, serverError } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { hashPassword } from "@/lib/server/password";
import { allow } from "@/lib/server/redis";
import { createSession } from "@/lib/server/session";
import type { User } from "@/types/user";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail("Request refused.", 403);
  try {
    const input = await readFields(request, "name", "email", "password");
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const { password } = input;

    if (!name || name.length > 100) return fail("Enter your name (up to 100 characters).", 400);
    if (email.length > 254 || !EMAIL.test(email)) return fail("Enter a valid email address.", 400);
    if (password.length < 8 || password.length > 128) return fail("Use a password of 8 to 128 characters.", 400);

    if (!(await allow(`signup:${clientIp(request)}`, 10, 60 * 60))) return fail("Too many attempts. Try again later.", 429);

    // One statement, so two simultaneous sign-ups cannot both succeed.
    const [user] = await query<User>(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id, name, email",
      [name, email, await hashPassword(password)],
    );
    if (!user) return fail("An account with this email already exists. Log in instead.", 409);

    await createSession(user);
    return Response.json({ user }, { status: 201 });
  } catch (error) {
    return serverError("signup", error);
  }
}
