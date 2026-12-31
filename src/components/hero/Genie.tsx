"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";

export const GENIE_W = 300;
const H = 266;
const NECK = 18; // half-width where the card leaves the link
const ROWS = 24;

const SHADOW = "drop-shadow(0 14px 22px rgba(8,40,140,.3))";
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

/** Outline of the card at progress p (0 = inside the link, 1 = fully open). */
export function genie(p: number, anchor: number, width = GENIE_W, height = H) {
  const rise = smooth(clamp(p / 0.65)); // the neck stretches upward first
  const widen = smooth(clamp((p - 0.35) / 0.65)); // then the base fills out
  const top = 1 - rise;
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= ROWS; i++) {
    const v = top + (rise * i) / ROWS;
    const pinch = smooth(v) * (1 - widen); // S-curve down each side
    const y = `${(v * height).toFixed(1)}px`;
    left.push(`${(pinch * (anchor - NECK)).toFixed(1)}px ${y}`);
    right.push(`${(width + pinch * (anchor + NECK - width)).toFixed(1)}px ${y}`);
  }
  return { clip: `polygon(${[...left, ...right.reverse()].join(",")})`, shift: top * height };
}

/** macOS-style genie popover. `anchor` is the link's centre, measured from the card's left edge. */
export function Genie({ id, open, left, anchor, title, text, image }: {
  id: string; open: boolean; left: number; anchor: number; title: string; text: string; image: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const progress = useRef(0);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = still ? 1 : open ? 520 : 380;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const d = Math.max(0, now - last) / duration;
      last = now;
      const p = clamp(progress.current + (open ? d : -d));
      progress.current = p;
      const { clip, shift } = genie(p, anchor);
      root.current!.style.visibility = p ? "visible" : "hidden";
      card.current!.style.clipPath = clip;
      body.current!.style.transform = `translateY(${shift}px)`;
      // A shadow that follows the clip is costly to repaint, so it waits for the card to settle.
      root.current!.style.filter = p === 1 ? SHADOW : "none";
      if (p !== (open ? 1 : 0)) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, anchor]);

  return (
    // The shadow sits on the wrapper because clip-path would cut it off the card.
    <div ref={root} id={id} role="tooltip" className="pointer-events-none invisible absolute" style={{ left, bottom: 70, width: GENIE_W, height: H }}>
      <div ref={card} className="h-full overflow-hidden rounded-3xl border-2 border-white" style={{ background: "linear-gradient(150deg,#f6f9ff,#e0eafd 60%,#edf2ff)" }}>
        <div ref={body}>
          <Image src={image} alt="" width={300} height={112} unoptimized loading="eager" className="block h-28 w-full object-cover" />
          <div className="px-5 py-3">
          <p className="font-heading text-xl font-semibold text-[#0a55f5]">{title}</p>
          <p className="mt-1 text-[15px] font-medium leading-snug text-[#33406e]">{text}</p>
            <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-[#0a55f5]">
              Click to explore <ArrowRight size={16} aria-hidden />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
