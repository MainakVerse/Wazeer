import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StudioProvider } from "@/components/layout/Studio";
import { sessionUser } from "@/lib/server/session";

/**
 * The session is checked once, on the server, when the studio is first opened. A layout is not
 * re-rendered when moving between its pages, so anything that serves private data must check the
 * session itself.
 */
async function SignedIn({ children }: { children: React.ReactNode }) {
  const user = await sessionUser();
  if (!user) redirect("/");
  return <StudioProvider user={user}>{children}</StudioProvider>;
}

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<main className="h-dvh bg-[#edf1fd]" />}>
      <SignedIn>{children}</SignedIn>
    </Suspense>
  );
}
