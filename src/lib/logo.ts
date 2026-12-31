/* A client's logo, as the SVG markup kept in `clients.logo`. Used on the server only. */

/** Sites that describe a company: their icon is not the company's logo. */
const NOT_THEIRS = /(^|\.)(wikipedia\.org|linkedin\.com|crunchbase\.com|tofler\.in|zaubacorp\.com|facebook\.com|x\.com|twitter\.com|instagram\.com|youtube\.com)$/;
const COLOURS = ["#0a3df5", "#04277c", "#6d28d9", "#0b7285", "#0f6b3c", "#b45309", "#a11d1d", "#9d174d"];

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`;

export function initialsLogo(name: string) {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter((w) => w && !/^(of|and|the|for)$/i.test(w));
  const letters = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? "?").slice(0, 2)).toUpperCase();
  const colour = COLOURS[[...name].reduce((sum, c) => sum + c.codePointAt(0)!, 0) % COLOURS.length];
  return svg(`<rect width="64" height="64" rx="14" fill="${colour}"/><text x="32" y="33" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" font-size="26" font-weight="700" fill="#fff">${letters}</text>`);
}

/** The icon of the company's own website, or its initials when there is none. */
export async function clientLogo(name: string, website: string) {
  try {
    const host = new URL(website).hostname.replace(/^www\./, "");
    if (NOT_THEIRS.test(host)) return initialsLogo(name);
    // A fixed service is asked, so no address that came from a web page is ever opened here.
    const response = await fetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`, { signal: AbortSignal.timeout(10_000) });
    const type = response.headers.get("content-type")?.split(";")[0] ?? "";
    // 404 is the service's answer, with a plain globe, for a site without an icon.
    if (!response.ok || !/^image\/(png|jpeg|x-icon|vnd\.microsoft\.icon|gif|webp)$/.test(type)) return initialsLogo(name);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 200_000) return initialsLogo(name);
    return svg(`<rect width="64" height="64" rx="14" fill="#fff"/><rect x=".5" y=".5" width="63" height="63" rx="13.5" fill="none" stroke="#dce3f5"/><image x="8" y="8" width="48" height="48" href="data:${type};base64,${bytes.toString("base64")}"/>`);
  } catch {
    return initialsLogo(name);
  }
}
