"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import DecryptedText from "@/components/ui/DecryptedText";

const PHRASES = ["Modern Teams", "Smart FDEs", "Business Addicts"];
const HOLD = 3000;
const MAX_W = 550; // width of the headline's first line
const SIZE = 61;
const BASELINE = SIZE * 0.85; // where Poppins sits in a line box of its own size

/** Second headline line: "for" plus a phrase that decrypts in as it changes. */
export function RotatingLine() {
  const [index, setIndex] = useState(0);
  const line = useRef<HTMLDivElement>(null);
  const phrase = PHRASES[index];

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % PHRASES.length), HOLD);
    return () => clearInterval(timer);
  }, []);

  // Shrink long phrases so they stay clear of the product panel.
  useLayoutEffect(() => {
    const el = line.current!;
    const fit = () => {
      el.style.transform = `scale(${Math.min(1, MAX_W / el.offsetWidth)})`;
    };
    fit();
    document.fonts.ready.then(fit);
  }, [phrase]);

  return (
    <div
      ref={line}
      aria-hidden
      className="absolute whitespace-nowrap font-heading font-bold text-white"
      style={{ left: 86, top: 388 - BASELINE, fontSize: SIZE, lineHeight: `${SIZE}px`, transformOrigin: `0 ${BASELINE}px` }}
    >
      for{" "}
      <DecryptedText
        key={phrase}
        text={phrase}
        animateOn="view"
        sequential
        revealDirection="start"
        speed={60}
        maxIterations={10}
        scrambleColor="#7fb6ff"
      />
    </div>
  );
}
