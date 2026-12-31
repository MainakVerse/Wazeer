"use client";

import { ArrowRight, CalendarCheck, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CompactFooter } from "./Footer";
import { Mark } from "./primitives";
import { SLIDES, useSlides } from "./Showcase";

const BTN = "flex h-11 flex-1 items-center text-sm sm:text-base justify-center gap-2 rounded-full font-semibold focus-visible:outline-4 focus-visible:outline-sky-300";

/** A product screen laid flat and scaled from its 1880×1200 design size. */
function Flat({ index, scale, live = false }: { index: number; scale: number; live?: boolean }) {
  const { Screen } = SLIDES[index];
  return (
    <div className={live ? "panel live" : "panel"} style={{ width: 1880, height: 1200, transform: `scale(${scale})`, boxShadow: "inset 0 0 0 7px rgba(255,255,255,.92)" }}>
      <Screen />
    </div>
  );
}

/** Takes whatever height is left and fits the screen inside it. */
function Preview() {
  const { active, previous } = useSlides();
  const area = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [zoomed, setZoomed] = useState<number | null>(null);
  const scale = width / 1880;

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect: box }]) => {
      setWidth(Math.min(box.width, (box.height * 1880) / 1200, 720));
    });
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={area} className="relative min-h-32 flex-1 self-stretch">
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width }}>
      <button
        type="button"
        onClick={() => setZoomed(active)}
        aria-label={`Enlarge the ${SLIDES[active].name} screen`}
        className="relative block w-full [perspective:1400px]"
        style={{ height: 1200 * scale }}
      >
        {SLIDES.map(({ name }, i) => (
          <span
            key={name}
            aria-hidden
            className={`absolute inset-0 block overflow-hidden text-left shadow-[0_18px_40px_rgba(8,40,140,.35)] ${i === active ? (previous < 0 ? "" : "flip-in") : i === previous ? "flip-out" : "invisible"}`}
            style={{ borderRadius: 72 * scale }}
          >
            <Flat index={i} scale={scale} live={i === active} />
          </span>
        ))}
      </button>

      {zoomed !== null && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onClose={() => setZoomed(null)}
          aria-label={`${SLIDES[zoomed].name} screen, enlarged`}
          className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-[#021a66] p-0"
        >
          <div className="h-full w-full overflow-auto overscroll-contain">
            {/* Swipe in any direction to read the screen at a legible size. */}
            <div className="relative m-4 mt-16 overflow-hidden" style={{ width: 1880 * 0.55, height: 1200 * 0.55, borderRadius: 40 }}>
              <Flat index={zoomed} scale={0.55} />
            </div>
          </div>
          <button type="button" onClick={(e) => e.currentTarget.closest("dialog")?.close()} aria-label="Close" className="absolute right-3 top-3 rounded-full bg-white p-3 text-[#0a1240] shadow-lg">
            <X size={20} aria-hidden />
          </button>
        </dialog>
      )}
      </div>
    </div>
  );
}

/** Phones and narrow or short windows: one screen tall, with real, fluid text. */
export function Mobile({ vw, vh, onGetStarted }: { vw: number; vh: number; onGetStarted: () => void }) {
  const split = vw > vh && vw >= 640; // landscape: copy and product side by side

  return (
    <div className="relative flex h-full flex-col overflow-y-auto overflow-x-hidden">
      <div className={`mx-auto w-full max-w-5xl flex-1 px-4 pt-4 ${split ? "grid grid-cols-2 gap-7" : "flex flex-col gap-4"}`}>
        <div className={`text-white ${split ? "self-center" : "mx-auto flex w-full max-w-xl flex-1 flex-col"}`}>
          <header className="flex items-center justify-center gap-3">
            <span className="relative h-6 w-11">
              <Mark x={0} y={0} w={44} tone="hero" />
            </span>
            <span className="font-heading text-2xl font-semibold">Wazeer</span>
          </header>
          {/* Sits low in the top half, so headline and buttons land near the middle. */}
          <div className={split ? "" : "mt-auto pt-4"}>
          <h1 className="mt-[2dvh] text-balance text-center font-heading font-bold leading-[1.12]" style={{ fontSize: split ? "clamp(22px, min(4.4vw, 8dvh), 52px)" : "clamp(26px, min(9vw, 5.2dvh), 52px)" }}>
            The AI <span className="text-[#9cc8ff]">Delivery OS</span> for Modern Teams
          </h1>
          <div className="mt-[2dvh] flex gap-3">
            <button type="button" onClick={onGetStarted} aria-haspopup="dialog" className={`${BTN} bg-white text-[#0a4ae0] shadow-[0_14px_34px_rgba(0,20,100,.28)]`}>
              <ArrowRight size={20} aria-hidden /> Get Started
            </button>
            <a href="#join-waitlist" className={`${BTN} border border-white/70 text-white`}>
              <CalendarCheck size={20} aria-hidden /> Join Waitlist
            </a>
          </div>
          </div>
        </div>
        <Preview />
      </div>
      <CompactFooter />
    </div>
  );
}
