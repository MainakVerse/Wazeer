"use client";

import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { genie } from "./Genie";
import { PAGES } from "./pages";
import { Mark } from "./primitives";

/** True once the hash has changed in this visit, so history.back() stays on the site. */
let navigated = false;

function subscribe(onChange: () => void) {
  const changed = () => {
    navigated = true;
    onChange();
  };
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
}
const snapshot = () => window.location.hash.slice(1);

function goHome() {
  if (navigated) return window.history.back();
  // Opened straight from a shared link: there is no home entry to go back to.
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

/** Full-screen page that genies out of its footer link and back into it. */
export function PageView() {
  const hash = useSyncExternalStore(subscribe, snapshot, () => "");
  const target = PAGES.find((p) => p.slug === hash);
  const [shown, setShown] = useState(target);
  if (target && target !== shown) setShown(target); // keep the page while it closes

  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const open = Boolean(target);
  const slug = shown?.slug;

  useEffect(() => {
    const el = dialog.current;
    if (!slug || !el) return;
    if (!el.open) el.showModal();

    const link = document.querySelector(`footer a[href="#${slug}"]`)?.getBoundingClientRect();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = still ? 1 : open ? 520 : 380;
    let last = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const d = Math.max(0, now - last) / duration;
      last = now;
      const p = Math.min(1, Math.max(0, progress.current + (open ? d : -d)));
      progress.current = p;
      const { clientWidth: w, clientHeight: h } = el;
      const { clip, shift } = genie(p, link ? link.left + link.width / 2 : w / 2, w, h);
      sheet.current!.style.clipPath = p === 1 ? "none" : clip;
      body.current!.style.transform = p === 1 ? "none" : `translateY(${shift}px)`;
      if (p !== (open ? 1 : 0)) frame = requestAnimationFrame(step);
      else if (!open) {
        el.close();
        setShown(undefined);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [open, slug]);

  if (!shown) return null;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="page-title"
      onCancel={(e) => {
        e.preventDefault();
        goHome();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-[#0a1240] backdrop:bg-transparent"
    >
      {/* Clipped from the first paint so the page never flashes before the animation. */}
      <div ref={sheet} className="h-full" style={{ clipPath: "inset(100% 0 0 0)", background: "linear-gradient(150deg,#f6f9ff,#e0eafd 60%,#edf2ff)" }}>
        <div ref={body} className="h-full overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 pb-10 pt-4">
            <div className="flex items-center justify-between">
              <button type="button" onClick={goHome} className="flex cursor-pointer items-center gap-2 rounded-full bg-[#0a55f5] py-2.5 pl-4 pr-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(10,85,245,.35)] transition hover:-translate-x-0.5 focus-visible:outline-4 focus-visible:outline-sky-300">
                <ArrowLeft size={18} aria-hidden /> Back
              </button>
              <span className="flex items-center gap-2">
                <span className="relative h-[18px] w-8">
                  <Mark x={0} y={0} w={32} />
                </span>
                <span className="font-heading text-lg font-semibold">Wazeer</span>
              </span>
            </div>

            <Image src={`/images/banners/${shown.slug}.svg`} alt="" width={300} height={112} unoptimized loading="eager" className="mt-5 block h-auto w-full rounded-3xl" />
            <h1 id="page-title" className="mt-7 font-heading text-4xl font-bold text-[#0a55f5]">{shown.title}</h1>
            <p className="mt-2 text-lg font-medium text-[#33406e]">{shown.teaser}</p>
            <ul className="mt-6 grid gap-3">
              {shown.points.map(([title, text]) => (
                <li key={title} className="rounded-3xl border-2 border-white bg-white/70 p-5 shadow-[0_10px_30px_rgba(52,96,200,.12)]">
                  <h2 className="font-semibold">{title}</h2>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#44507a]">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </dialog>
  );
}
