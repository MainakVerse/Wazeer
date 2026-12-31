import { ArrowRight, CalendarCheck } from "lucide-react";
import { Ic, Mark } from "./primitives";
import { RotatingLine } from "./RotatingLine";

const BTN = "absolute block rounded-full transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-4 focus-visible:outline-sky-300";

/** SVG text pinned to the mockup's baseline and width. */
function Line({ x, y, w, size, weight = 700, fill = "#fff", children }: {
  x: number; y: number; w: number; size: number; weight?: number; fill?: string; children: React.ReactNode;
}) {
  return (
    <text x={x} y={y} textLength={w} lengthAdjust="spacingAndGlyphs" fontSize={size} fontWeight={weight} fill={fill}>
      {children}
    </text>
  );
}

export function Copy({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <>
      <header>
        <Mark x={86} y={157} w={72} tone="hero" />
        <svg className="absolute left-0 top-0 overflow-visible font-heading" width={700} height={420}>
          <Line x={182} y={195} w={178} size={49} weight={600}>Wazeer</Line>
        </svg>
      </header>
      <h1 aria-label="The AI Delivery OS for Modern Teams">
        <svg className="absolute left-0 top-0 overflow-visible font-heading" width={700} height={420} aria-hidden>
          <defs>
            <linearGradient id="accent" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7fb6ff" />
              <stop offset="1" stopColor="#b7d6ff" />
            </linearGradient>
          </defs>
          <Line x={86} y={321} w={550} size={61}>
            The AI <tspan fill="url(#accent)">Delivery OS</tspan>
          </Line>
        </svg>
        <RotatingLine />
      </h1>
      <p aria-label="Plan, build and deliver with AI — from ideation to execution, operations to outcomes, all in one unified platform.">
        <svg className="absolute left-0 top-0 overflow-visible" width={700} height={520} aria-hidden>
          <Line x={88} y={452} w={532} size={20.5} weight={500} fill="#eef4ff">Plan, build and deliver with AI — from ideation to execution,</Line>
          <Line x={88} y={484} w={466} size={20.5} weight={500} fill="#eef4ff">operations to outcomes, all in one unified platform.</Line>
        </svg>
      </p>

      <button type="button" onClick={onGetStarted} aria-haspopup="dialog" className={`${BTN} cursor-pointer bg-white`} style={{ left: 90, top: 541, width: 236, height: 69, color: "#0a4ae0", boxShadow: "0 14px 34px rgba(0,20,100,.28)" }}>
        <Ic i={ArrowRight} x={52} y={35} s={36} c="#0a55f5" sw={2.6} />
        <span className="absolute whitespace-nowrap font-semibold" style={{ left: 80, top: 16, fontSize: 24.5, lineHeight: "37px" }}>Get Started</span>
      </button>
      <a href="#join-waitlist" className={`${BTN} text-white hover:bg-white/10`} style={{ left: 347, top: 541, width: 258, height: 69, border: "1.5px solid rgba(205,225,255,.8)" }}>
        <Ic i={CalendarCheck} x={56} y={33} s={34} c="#fff" />
        <span className="absolute whitespace-nowrap font-semibold" style={{ left: 88, top: 15, fontSize: 24.5, lineHeight: "37px" }}>Join Waitlist</span>
      </a>
    </>
  );
}
