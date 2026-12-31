"use client";

import type { LucideIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { send } from "@/components/workspace/useWorkspace";

const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
export const day = (iso: string) => (iso ? date.format(new Date(iso)).replace("Sept", "Sep") : "Undated");

export const PRIMARY = "flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0a3df5] px-4 text-[14px] font-bold text-white hover:brightness-110 disabled:cursor-default disabled:opacity-50";
export const SECONDARY = "flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#d5def5] bg-white px-3 text-[13px] font-bold text-[#0a3df5] hover:bg-[#eef3fe]";

/** Saves a change to one client and reads the page again. */
export function useChange(id: number) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  async function save(url: string, method: string, body?: unknown) {
    const failed = await send(url, method, body);
    if (!failed) router.refresh();
    return failed;
  }
  /** For forms, which show what went wrong themselves. */
  const change = (body: Record<string, unknown>) => save(`/api/clients/${id}`, "PATCH", body);
  /** For buttons: `key` marks which one is working, and a failure shows on the page. */
  async function run(key: string, body: Record<string, unknown>) {
    setBusy(key);
    setError("");
    setError((await change(body)) ?? "");
    setBusy("");
  }
  return { change, run, save, reload: () => router.refresh(), error, setError, busy };
}

export type Change = ReturnType<typeof useChange>;

export function IconButton({ icon: Icon, label, onClick, disabled, spin, on }: {
  icon: LucideIcon; label: string; onClick: () => void; disabled?: boolean; spin?: boolean; on?: boolean;
}) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={on} disabled={disabled} onClick={onClick} className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#e0e6f8] disabled:cursor-default disabled:opacity-50 ${on ? "bg-[#e2f5e3] text-[#0b6b14]" : "bg-white text-[#0a3df5] hover:bg-[#eef3fe]"}`}>
      <Icon size={17} className={spin ? "animate-spin" : ""} aria-hidden />
    </button>
  );
}
