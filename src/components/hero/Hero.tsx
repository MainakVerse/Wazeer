"use client";

import { useState, useSyncExternalStore } from "react";
import { AuthModal } from "@/components/ui/AuthModal";
import { useSession } from "@/hooks/useSession";
import { Copy } from "./Copy";
import { Footer } from "./Footer";
import { Mobile } from "./Mobile";
import { PageView } from "./PageView";
import { Preloader } from "./Preloader";
import { Showcase } from "./Showcase";
import { Waves } from "./Waves";

const W = 1671;
const H = 941;

function subscribe(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const snapshot = () => `${document.documentElement.clientWidth}x${window.innerHeight}`;

export function Hero() {
  // Empty on the server; the canvas renders once the viewport is known.
  const size = useSyncExternalStore(subscribe, snapshot, () => "");
  const [vw, vh] = size.split("x").map(Number);
  // The fixed desktop canvas would be unreadably small here.
  const compact = vw / vh < 1.1 || vw < 900 || vh < 500;
  const [authOpen, setAuthOpen] = useState(false);
  const openAuth = () => setAuthOpen(true);
  const [user, setUser] = useSession();

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#1149d0]">
      <Preloader ready={Boolean(size)} />
      {size && <Waves portrait={compact} />}
      {size && !compact && (
        <div
          className="absolute left-1/2 top-1/2"
          style={{ width: W, height: H, transform: `translate(-50%,-50%) scale(${Math.min(vw / W, vh / H)})` }}
        >
          <Copy onGetStarted={openAuth} />
          <Showcase />
          <Footer />
        </div>
      )}
      {size && compact && <Mobile vw={vw} vh={vh} onGetStarted={openAuth} />}
      {user && (
        <button type="button" onClick={openAuth} aria-haspopup="dialog" aria-label={`Account: ${user.name}`} className="absolute right-3 top-3 flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#0a55f5] font-semibold text-white shadow-lg focus-visible:outline-4 focus-visible:outline-sky-300">
          {user.name[0].toUpperCase()}
        </button>
      )}
      <PageView />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} user={user} onUser={setUser} />
    </main>
  );
}
