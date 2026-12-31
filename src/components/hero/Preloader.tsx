"use client";

import { useEffect, useState } from "react";

/** Long enough for one full fill, counted from navigation so slow loads don't wait extra. */
const MIN_MS = 1000;
const ZIGZAG = "M7 7 L21 33 L36 8 L51 33 L65 7";

/** Server-rendered, so it shows before any JavaScript arrives. */
export function Preloader({ ready }: { ready: boolean }) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) timer = setTimeout(() => setDone(true), Math.max(0, MIN_MS - performance.now()));
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [ready]);

  return (
    <div role="status" aria-label="Loading" className={`preloader fixed inset-0 z-[100] flex items-center justify-center bg-[#1149d0] ${done ? "preloader-done" : ""}`}>
      <svg width="144" height="80" viewBox="0 0 72 40" fill="none" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={ZIGZAG} stroke="#fff" strokeOpacity=".2" />
        <path d={ZIGZAG} stroke="#fff" pathLength={1} className="preloader-fill" />
      </svg>
    </div>
  );
}
