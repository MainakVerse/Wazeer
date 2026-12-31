import type { LucideIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { brands } from "./brands";

export const INK = "#0a1240";
export const BLUE = "#0a55f5";

/** Absolutely positioned box, in design pixels. */
export function Box({ x, y, w, h, r = 0, bg, style, children }: {
  x: number; y: number; w: number; h: number; r?: number; bg?: string;
  style?: CSSProperties; children?: ReactNode;
}) {
  return (
    <div className="absolute" style={{ left: x, top: y, width: w, height: h, borderRadius: r, background: bg, ...style }}>
      {children}
    </div>
  );
}

export function Card(p: { x: number; y: number; w: number; h: number; r?: number; children?: ReactNode }) {
  return (
    <Box
      r={24}
      bg="rgba(250,252,255,.78)"
      style={{ boxShadow: "0 10px 30px rgba(52,96,200,.13), inset 0 0 0 2px rgba(255,255,255,.85)" }}
      {...p}
    />
  );
}

/** Scales a label to the width measured in the mockup. offsetWidth ignores transforms. */
function fit(el: HTMLSpanElement | null) {
  if (!el) return;
  const apply = () => {
    const w = Number(el.dataset.w);
    if (w && el.offsetWidth) el.style.transform = `scaleX(${w / el.offsetWidth})`;
  };
  apply();
  document.fonts.ready.then(apply);
}

/** Text placed by its vertical centre. */
export function T({ x, y, s, w, b = 600, c = INK, className = "", delay, children }: {
  x: number; y: number; s: number; w?: number; b?: number; c?: string; className?: string; delay?: number; children: string;
}) {
  return (
    <span
      ref={fit}
      data-w={w}
      className={`absolute origin-left whitespace-nowrap ${className}`}
      style={{ left: x, top: y - s, fontSize: s, lineHeight: `${s * 2}px`, fontWeight: b, color: c, animationDelay: delay === undefined ? undefined : `${delay}s` }}
    >
      {children}
    </span>
  );
}

/** Lucide icon placed by its centre. */
export function Ic({ i: Icon, x, y, s, c = INK, sw = 2, fill }: {
  i: LucideIcon; x: number; y: number; s: number; c?: string; sw?: number; fill?: string;
}) {
  return <Icon className="absolute" style={{ left: x - s / 2, top: y - s / 2 }} size={s} color={c} strokeWidth={sw} fill={fill ?? "none"} />;
}

export function Brand({ name, x, y, s }: { name: keyof typeof brands; x: number; y: number; s: number }) {
  const { viewBox, body } = brands[name];
  return (
    <svg
      className="absolute"
      style={{ left: x - s / 2, top: y - s / 2, color: "#0b0b0f" }}
      width={s} height={s} viewBox={viewBox}
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

const W_TONES = {
  white: ["#ffffff", "#ffffff", "#ffffff"],
  hero: ["#ffffff", "#b9d4ff", "#5b9bff"],
  blue: ["#0a46e0", "#1f6bff", "#4f9bff"],
  deep: ["#06247f", "#1656ee", "#4a8dff"],
  ink: ["#0a1240", "#0a1240", "#0a1240"],
};

/** Wazeer "W" mark: three overlapping rounded strokes. */
export function Mark({ x, y, w, tone = "blue" }: { x: number; y: number; w: number; tone?: keyof typeof W_TONES }) {
  const [a, b, c] = W_TONES[tone];
  return (
    <svg className="absolute" style={{ left: x, top: y }} width={w} height={(w * 40) / 72} viewBox="0 0 72 40" fill="none" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 7 L21 33 L36 8" stroke={a} />
      <path d="M65 7 L51 33" stroke={c} />
      <path d="M36 7 L51 33" stroke={b} opacity=".94" />
    </svg>
  );
}
