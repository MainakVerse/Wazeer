"use client";

import { useEffect, useState } from "react";

/** Long enough for one full fill, counted from navigation so slow loads don't wait extra. */
const MIN_MS = 1000;
const ZIGZAG = "M7 7 L21 33 L36 8 L51 33 L65 7";

function Mark({ className }: { className?: string }) {
  return (
    <svg width="144" height="80" viewBox="0 0 72 40" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" className={`absolute inset-0 ${className ?? ""}`}>
      <path d={ZIGZAG} />
    </svg>
  );
}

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
      {/* The fill is a wipe made of two opposite slides: transforms stay smooth while the main thread is busy. */}
      <div className="relative h-20 w-36" aria-hidden>
        <Mark className="opacity-20" />
        <div className="preloader-fill absolute inset-0 overflow-hidden">
          <div className="preloader-counter">
            <Mark />
          </div>
        </div>
      </div>
    </div>
  );
}
