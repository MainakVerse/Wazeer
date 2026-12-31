"use client";

import { Bell, CircleAlert, CircleCheck, LoaderCircle, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Notice } from "@/types/intake";

/** Fired on `window`: ask for news now, and here is the news. */
export const CHECK = "jobs:check";
export const NEWS = "jobs:news";

const NAMES = { analyse: "Intake analysis", transcribe: "Meeting transcript", documents: "Documents" };
const title = (n: Notice) =>
  `${NAMES[n.type]} ${n.status === "done" ? "ready" : n.status === "failed" ? "failed" : n.type === "documents" ? `${n.done}/${n.total}…` : "in progress…"}`;

/** Kept outside the component, which is mounted again on every page. */
let cache: Notice[] = [];
const announced = new Set<number>();
const keep = (jobs: Notice[]) => (cache = jobs);

/** The bell of the header: work in progress, and the agent's summary of what has finished. */
export function Notifications({ className }: { className: string }) {
  const [jobs, setJobs] = useState(cache);
  const [open, setOpen] = useState(false);
  const [toasts, setToasts] = useState<Notice[]>([]);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    let latest = 0;
    async function check() {
      clearTimeout(timer);
      const turn = ++latest;
      const response = await fetch("/api/notifications").catch(() => null);
      const reply = response?.ok ? ((await response.json().catch(() => null)) as { jobs: Notice[] } | null) : null;
      if (stopped || turn !== latest) return;
      if (reply) {
        setJobs(keep(reply.jobs));
        window.dispatchEvent(new CustomEvent(NEWS, { detail: cache }));
        // Shown once: as it finishes, or on coming back after it did.
        const fresh = cache.filter((n) => n.status !== "running" && !n.seen && !announced.has(n.id));
        fresh.forEach((n) => announced.add(n.id));
        if (fresh.length) setToasts((all) => [...fresh, ...all].slice(0, 3));
      }
      timer = setTimeout(check, cache.some((n) => n.status === "running") ? 5000 : 30_000);
    }
    check();
    window.addEventListener(CHECK, check);
    window.addEventListener("focus", check);
    return () => {
      stopped = true;
      clearTimeout(timer);
      window.removeEventListener(CHECK, check);
      window.removeEventListener("focus", check);
    };
  }, []);

  const unread = jobs.filter((n) => n.status !== "running" && !n.seen).length;
  const running = jobs.some((n) => n.status === "running");

  function read(id?: number) {
    setJobs(keep(cache.map((n) => (n.status !== "running" && (id === undefined || n.id === id) ? { ...n, seen: true } : n))));
    setToasts((all) => (id === undefined ? [] : all.filter((n) => n.id !== id)));
    fetch("/api/notifications", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => {});
  }

  const item = (n: Notice) => (
    <Link href={`/${n.discovery ? "discovery" : "intake"}/${n.intakeId}`} onClick={() => { setOpen(false); if (n.status !== "running") read(n.id); }} className="flex min-w-0 flex-1 gap-2 p-3 hover:bg-[#f0f5ff]">
      {n.status === "running" ? <LoaderCircle size={18} className="mt-0.5 shrink-0 animate-spin text-[#0b5cf5]" aria-hidden />
        : n.status === "failed" ? <CircleAlert size={18} className="mt-0.5 shrink-0 text-[#dc2626]" aria-hidden />
          : <CircleCheck size={18} className="mt-0.5 shrink-0 text-[#16a34a]" aria-hidden />}
      <span className="min-w-0">
        <span className={`block text-[13px] ${n.seen ? "font-semibold" : "font-bold"}`}>{title(n)} · {n.client}</span>
        {n.summary && <span className="mt-0.5 block text-[12px] font-medium text-[#4a567f]">{n.summary}</span>}
      </span>
    </Link>
  );

  return (
    <div className="relative" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" className={`${className} relative`} aria-expanded={open} aria-label={`Notifications, ${unread} unread`} title="Notifications" onClick={() => { setOpen(!open); setToasts([]); }}>
        <Bell size={20} className={running ? "animate-pulse" : ""} />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#0b5cf5] px-1 text-[11px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-40 w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#dce3f5] bg-white shadow-[0_16px_40px_rgba(3,22,100,.18)]">
          <div className="flex items-center justify-between border-b border-[#e6ecf9] px-3 py-2">
            <h2 className="text-[14px] font-bold">Notifications</h2>
            {unread > 0 && <button type="button" onClick={() => read()} className="cursor-pointer text-[12px] font-bold text-[#0a3df5] hover:underline">Mark all read</button>}
          </div>
          <ul className="max-h-[60dvh] divide-y divide-[#e6ecf9] overflow-auto">
            {jobs.map((n) => <li key={n.id} className={`flex ${n.seen || n.status === "running" ? "" : "bg-[#f5f8fe]"}`}>{item(n)}</li>)}
            {!jobs.length && <li className="p-4 text-center text-[13px] font-medium text-[#56628c]">Nothing yet.</li>}
          </ul>
        </div>
      )}
      {!open && toasts.length > 0 && (
        <ul role="status" className="fixed bottom-4 right-4 z-50 flex w-[min(360px,calc(100vw-32px))] flex-col gap-2">
          {toasts.map((n) => (
            <li key={n.id} className="flex items-start rounded-2xl border border-[#dce3f5] bg-white shadow-[0_16px_40px_rgba(3,22,100,.18)]">
              {item(n)}
              <button type="button" aria-label="Dismiss" onClick={() => setToasts((all) => all.filter((t) => t.id !== n.id))} className="cursor-pointer p-2"><X size={16} aria-hidden /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
