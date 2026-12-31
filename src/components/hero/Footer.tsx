"use client";

import { useState } from "react";
import { Genie, GENIE_W } from "./Genie";
import { PAGES } from "./pages";

const WIDTH = 1627;
const REACH = 210; // how far the Dock wave spreads from the pointer

const DIVIDERS = [531, 661, 790, 907, 1028, 1125, 1508];

const glass = {
  background: "linear-gradient(180deg,rgba(255,255,255,.66),rgba(235,243,255,.82))",
  boxShadow: "inset 0 0 0 2px rgba(255,255,255,.85), 0 8px 30px rgba(60,110,220,.14)",
};

export function Footer() {
  // Pointer (or focused link) position along the footer, in design pixels.
  const [pointer, setPointer] = useState<number | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const leave = () => {
    setPointer(null);
    setActive(null);
  };

  return (
    <footer className="absolute z-50 rounded-[42px] text-[#0b1338]" style={{ left: 22, top: 835, width: WIDTH, height: 84, ...glass }}>
      <span className="absolute font-bold" style={{ left: 64, top: 22, fontSize: 28, lineHeight: "40px" }}>Wazeer</span>
      <nav
        onPointerMove={(e) => {
          // The nav has no size of its own, so measure the footer. The ratio undoes canvas scaling.
          const box = e.currentTarget.parentElement!.getBoundingClientRect();
          setPointer(((e.clientX - box.left) / box.width) * WIDTH);
        }}
        onPointerLeave={leave}
        onKeyDown={(e) => e.key === "Escape" && setActive(null)}
      >
        {PAGES.map(({ slug, title: label, x: cx, icon: Icon, teaser }) => {
          const x = cx - 22;
          const near = pointer === null ? 0 : Math.max(0, 1 - Math.abs(pointer - x) / REACH);
          const wave = Math.sin((near * Math.PI) / 2) ** 2;
          const left = Math.min(Math.max(x - GENIE_W / 2, 12), WIDTH - GENIE_W - 12);
          const id = `footer-tip-${slug}`;
          return (
            <div key={label}>
              <a
                href={`#${slug}`}
                aria-describedby={id}
                onPointerEnter={() => setActive(label)}
                onFocus={(e) => {
                  // Closing a page hands focus back to its link; only keyboard focus should pop up.
                  if (!e.currentTarget.matches(":focus-visible")) return;
                  setPointer(x);
                  setActive(label);
                }}
                onBlur={leave}
                className={`absolute flex origin-bottom -translate-x-1/2 items-center gap-1.5 whitespace-nowrap px-2 font-semibold transition-[transform,color,filter,opacity] duration-150 ease-out motion-reduce:transform-none! ${active === label ? "text-[#0a55f5]" : active ? "opacity-70 blur-[2px]" : ""}`}
                style={{ left: x, top: 29, fontSize: 19, lineHeight: "30px", transform: `translateY(${-9 * wave}px) scale(${1 + 0.38 * wave})` }}
              >
                <Icon size={17} strokeWidth={2.2} className="text-[#0a55f5]" aria-hidden />
                {label}
              </a>
              <Genie id={id} open={active === label} left={left} anchor={x - left} title={label} text={teaser} image={`/images/banners/${slug}.svg`} />
            </div>
          );
        })}
      </nav>
      {DIVIDERS.map((x) => (
        <span key={x} className="absolute bg-[#b4c6ec]" style={{ left: x - 22, top: 31, width: 1.5, height: 24 }} />
      ))}
    </footer>
  );
}

/** Narrow screens: a row of round icon links, no panel behind them. */
export function CompactFooter() {
  return (
    <footer className="shrink-0 px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <nav className="flex justify-center gap-3">
        {PAGES.filter((p) => p.mobile).map(({ slug, title, icon: Icon }) => (
          <a
            key={slug}
            href={`#${slug}`}
            aria-label={title}
            className="flex size-10 items-center justify-center rounded-full bg-white text-[#0a55f5] shadow-[0_6px_16px_rgba(8,40,140,.3)] focus-visible:outline-4 focus-visible:outline-sky-300"
          >
            <Icon size={18} strokeWidth={2.2} aria-hidden />
          </a>
        ))}
      </nav>
    </footer>
  );
}
