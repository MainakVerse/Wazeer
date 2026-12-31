"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CHECK, NEWS } from "@/components/layout/Notifications";
import type { Notice } from "@/types/intake";

/** The work running for this intake; the page is read again whenever it moves on. */
export function useJobs(id: number) {
  const router = useRouter();
  const [running, setRunning] = useState<Notice[]>([]);
  const last = useRef("");
  useEffect(() => {
    const news = (event: Event) => {
      const mine = (event as CustomEvent<Notice[]>).detail.filter((n) => n.intakeId === id);
      const now = mine.map((n) => `${n.id}:${n.status}:${n.done}`).join();
      if (last.current && last.current !== now) router.refresh();
      last.current = now;
      setRunning(mine.filter((n) => n.status === "running"));
    };
    window.addEventListener(NEWS, news);
    window.dispatchEvent(new Event(CHECK));
    return () => window.removeEventListener(NEWS, news);
  }, [id, router]);
  return running;
}
