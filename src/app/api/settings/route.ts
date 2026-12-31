import { optionsFor } from "@/lib/preferences";
import { fail } from "@/lib/server/api";
import { query } from "@/lib/server/db";
import { audit, signedIn } from "@/lib/server/workspace";

export async function PUT(request: Request) {
  return signedIn(request, "settings", async (user, body) => {
    const tab = String(body.tab);
    if (tab === "Logo") {
      const image = String((body.data as Record<string, unknown> | undefined)?.image ?? "");
      if (image.length > 200_000 || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) return fail("Use a PNG, JPEG or WebP image under 140 KB.", 400);
      await query("INSERT INTO settings (key, data) VALUES ('Logo', $1) ON CONFLICT (key) DO UPDATE SET data = excluded.data", [{ image }]);
      await audit(user, "Changed the workspace logo");
      return Response.json({ ok: true });
    }
    const options = optionsFor(tab);
    if (!options) return fail("Unknown settings tab.", 400);
    const input = (body.data ?? {}) as Record<string, unknown>;
    const data: Record<string, string | number | boolean> = {};
    for (const o of options) {
      const value = input[o.key] ?? o.value;
      if (o.type === "switch") data[o.key] = value === true;
      else if (o.type === "number") {
        const n = Number(value);
        if (!Number.isFinite(n) || n < 0) return fail(`${o.label} must be a positive number.`, 400);
        data[o.key] = n;
      } else {
        const text = String(value).trim();
        if (text.length > 300 || (o.options && !o.options.includes(text))) return fail(`${o.label} is not valid.`, 400);
        data[o.key] = text;
      }
    }
    await query("INSERT INTO settings (key, data) VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET data = excluded.data", [tab, data]);
    await audit(user, `Saved ${tab} settings`);
    return Response.json({ ok: true });
  });
}
