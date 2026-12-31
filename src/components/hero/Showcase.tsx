"use client";

import { memo, useEffect, useState } from "react";
import { Chat, Dashboard, Integrations } from "./screens";

type Quad = [number, number, number, number, number, number, number, number];

const INTERVAL = 8000;
/** Matches the card-slot transition and card-leave animation in globals.css. */
const MOVE = 1100;

export const SLIDES: { name: string; Screen: React.ComponentType }[] = [
  { name: "Integrations", Screen: memo(Integrations) },
  { name: "Dashboard", Screen: memo(Dashboard) },
  { name: "AI Chat", Screen: memo(Chat) },
];

/** Corners (TL, TR, BR, BL) of the front card, in 1671×941 space. */
const PANEL: Quad = [690, 230, 1510, 158, 1480, 775, 612, 750];
/** CSS matrix3d that maps a w×h rectangle onto an arbitrary quadrilateral. */
function project(w: number, h: number, [x0, y0, x1, y1, x2, y2, x3, y3]: Quad) {
  const dx1 = x1 - x2, dy1 = y1 - y2, dx2 = x3 - x2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}

/** Advances every INTERVAL; picking a slide by hand restarts the countdown. */
export function useSlides() {
  const [{ active, previous }, setSlide] = useState({ active: 0, previous: -1 });

  useEffect(() => {
    const id = setTimeout(
      () => setSlide({ active: (active + 1) % SLIDES.length, previous: active }),
      INTERVAL,
    );
    return () => clearTimeout(id);
  }, [active]);

  const show = (next: number) => {
    if (next !== active) setSlide({ active: next, previous: active });
  };
  return { active, previous, show };
}

/**
 * 0 while the cards are moving, 1 once they land, 2 a moment later. Screen contents only restart
 * when nothing is travelling, because repainting a tilted panel drops frames.
 */
function usePhase(active: number) {
  const [state, setState] = useState({ active, phase: 0 });
  if (state.active !== active) setState({ active, phase: 0 });

  useEffect(() => {
    const landed = setTimeout(() => setState({ active, phase: 1 }), MOVE);
    const cued = setTimeout(() => setState({ active, phase: 2 }), MOVE + 80);
    return () => {
      clearTimeout(landed);
      clearTimeout(cued);
    };
  }, [active]);

  return state.active === active ? state.phase : 0;
}

/* The cards move by transform and opacity only, so the compositor can run the whole shuffle. */
export function Showcase() {
  const { active, previous, show } = useSlides();
  const phase = usePhase(active);
  const transform = project(1880, 1200, PANEL);

  return (
    <div className="pointer-events-none absolute inset-0 isolate">
      {SLIDES.map(({ name, Screen }, i) => {
        const slot = (i - active + SLIDES.length) % SLIDES.length;
        // The card leaving the front fades out, changes depth unseen, and fades in at the back.
        const leaving = i === previous;
        // "cued" holds a screen on its first frame until its card has landed in front.
        const screen = leaving
          ? ["live", "", "live cued"][phase]
          : slot === 0 && phase > 0 ? "live" : "live cued";
        return (
          <div key={name} className="absolute inset-0">
            <div className={`card-slot card-slot-${slot} ${leaving ? "card-leave" : ""} absolute inset-0`} style={{ zIndex: SLIDES.length - slot }}>
              <div className="card-enter absolute inset-0" style={{ animationDelay: `${(SLIDES.length - 1 - i) * 0.12}s` }}>
                {/* Each card floats on its own period so the three never move in step. */}
                <div className="card-float absolute inset-0" style={{ animationDuration: `${5 + i}s`, animationDelay: `${-i * 1.7}s` }}>
                  <button
                    type="button"
                    onClick={() => show(i)}
                    tabIndex={slot ? 0 : -1}
                    aria-label={slot ? `Show the Wazeer ${name} screen` : `Wazeer ${name} screen`}
                    className={`panel pointer-events-auto block text-left focus-visible:outline-8 focus-visible:outline-sky-300 ${screen} ${slot ? "cursor-pointer" : "cursor-default"}`}
                    style={{ width: 1880, height: 1200, transform }}
                  >
                    <Screen />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
