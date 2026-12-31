import "server-only";
import { env } from "./env";

/** One answer from the model, or null after logging why not. */
export async function chat(system: string, user: string, json = false) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${env("OPENAI_API_KEY")}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
      max_completion_tokens: 6000,
      ...(json ? { response_format: { type: "json_object" } } : {}),
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
    }),
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok) {
    console.error("[ai]", response.status, await response.text());
    return null;
  }
  return ((await response.json()) as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content?.trim() || null;
}
