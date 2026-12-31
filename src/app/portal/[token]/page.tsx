import type { Metadata } from "next";
import { io } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DOC_KINDS, type DiscoveryData, type DocKind } from "@/lib/discovery";
import { siteConfig } from "@/lib/config";
import { query } from "@/lib/server/db";
import { tokenHash } from "@/lib/server/discovery";

export const metadata: Metadata = {
  title: `Client portal | ${siteConfig.name}`,
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/**
 * What a client sees, read-only and without signing in: the stage, the next step and the documents shared with them.
 * Nothing else is read from the database, so drafts, notes, risks and money cannot slip onto the page.
 */
async function Portal({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  await io();
  const [row] = await query<{ id: number; stage: DiscoveryData["stage"]; nextStep: string }>(
    `SELECT intake_id AS id, data->>'stage' AS stage, data->'fields'->>'nextStep' AS "nextStep" FROM discoveries WHERE portal_hash = $1`,
    [tokenHash(token)],
  );
  if (!row) notFound();
  // The newest shared copy of each: one being revised still shows what was last shared.
  const documents = await query<{ kind: DocKind; version: number; content: string; date: string }>(
    `SELECT DISTINCT ON (kind) kind, version, content, to_char(shared_at, 'DD Mon YYYY') AS date
       FROM discovery_versions WHERE intake_id = $1 AND shared_at IS NOT NULL ORDER BY kind DESC, version DESC`,
    [row.id],
  );
  return (
    <>
      <dl className="grid gap-3 rounded-2xl border border-[#e0e6f8] bg-white p-5 sm:grid-cols-2">
        <div><dt className="text-[13px] font-bold">Stage</dt><dd className="text-[17px]">{row.stage}</dd></div>
        <div><dt className="text-[13px] font-bold">Next step</dt><dd className="text-[17px]">{row.nextStep || "unknown"}</dd></div>
      </dl>
      {documents.map((d) => (
        <article key={d.kind} className="rounded-2xl border border-[#e0e6f8] bg-white p-5">
          <h2 className="text-[19px] font-bold">{DOC_KINDS.find(([k]) => k === d.kind)?.[1]}</h2>
          <p className="text-[12px] text-[#4a567f]">Version {d.version} · shared {d.date}</p>
          <p className="whitespace-pre-wrap break-words pt-3 text-[14px]">{d.content}</p>
        </article>
      ))}
      {!documents.length && <p className="text-center text-[14px]">No documents have been shared yet.</p>}
    </>
  );
}

export default function PortalPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <main className="h-full overflow-auto bg-[#edf1fd] p-4 text-[#071358]">
      <div className="mx-auto flex max-w-[800px] flex-col gap-4">
        <h1 className="font-heading text-[22px] font-bold">Client portal</h1>
        <Suspense fallback={<p role="status" className="text-center text-[14px]">Loading…</p>}>
          <Portal params={params} />
        </Suspense>
      </div>
    </main>
  );
}
