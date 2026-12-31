/**
 * Full-bleed animated background. Each wave is rasterised once into its own layer and then only
 * transformed, so the GPU moves it without repainting. Don't animate paths or filters here.
 */
function Layer({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <svg className={`wave absolute inset-0 h-full w-full overflow-visible ${className}`} viewBox="0 0 1671 941" preserveAspectRatio="none" aria-hidden>
      {children}
    </svg>
  );
}

/* One wave length per 400 units, drawn twice so sliding by half loops without a seam. */
const MOBILE_WAVES = [
  { y: 150, amp: 75, dur: 8, fill: "#3f7ef8", opacity: 0.36 },
  { y: 390, amp: 90, dur: 6.5, fill: "#5592ff", opacity: 0.38, reverse: true },
  { y: 540, amp: 60, dur: 5.5, fill: "#6ea2ff", opacity: 0.4 },
  { y: 670, amp: 48, dur: 6, fill: "#b9d4ff", opacity: 0.45, reverse: true },
  { y: 750, amp: 36, dur: 5, fill: "#f6f9ff", opacity: 0.8 },
];

/** Phones get their own wave pattern; the wide artwork would show only a sliver there. */
function MobileWaves() {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: "linear-gradient(#022684, #0a3bb8 55%, #4f86f5)" }} aria-hidden>
      {MOBILE_WAVES.map((w) => (
        <svg
          key={w.y}
          className="wave wave-slide absolute left-0 top-0 h-full w-[200%]"
          style={{ animationDuration: `${w.dur}s`, animationDirection: w.reverse ? "reverse" : "normal" }}
          viewBox="0 0 800 850"
          preserveAspectRatio="none"
        >
          <path fill={w.fill} fillOpacity={w.opacity} d={`M0 ${w.y} Q100 ${w.y - w.amp} 200 ${w.y} T400 ${w.y} T600 ${w.y} T800 ${w.y} V900 H0 Z`} />
        </svg>
      ))}
    </div>
  );
}

export function Waves({ portrait }: { portrait: boolean }) {
  if (portrait) return <MobileWaves />;
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1671 941" preserveAspectRatio="none">
      <defs>
        <linearGradient id="base" gradientUnits="userSpaceOnUse" x1="200" y1="100" x2="1350" y2="560">
          <stop offset="0" stopColor="#022684" />
          <stop offset=".3" stopColor="#1149d0" />
          <stop offset=".55" stopColor="#3b76f2" />
          <stop offset=".8" stopColor="#8fbafd" />
          <stop offset="1" stopColor="#dce9fe" />
        </linearGradient>
        <radialGradient id="navy">
          <stop offset="0" stopColor="#001a6c" />
          <stop offset=".55" stopColor="#012381" stopOpacity=".8" />
          <stop offset="1" stopColor="#012381" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#2f68ff" />
          <stop offset="1" stopColor="#2f68ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="deep" gradientUnits="userSpaceOnUse" x1="0" y1="200" x2="700" y2="800">
          <stop offset="0" stopColor="#0a3bb8" stopOpacity="0" />
          <stop offset=".6" stopColor="#1250d8" stopOpacity=".55" />
          <stop offset="1" stopColor="#2f6cf0" stopOpacity=".8" />
        </linearGradient>
        <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d5e4fd" stopOpacity=".85" />
          <stop offset="1" stopColor="#f6f9ff" />
        </linearGradient>
        <filter id="soft" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="22" />
        </filter>
      </defs>
        <rect width="1671" height="941" fill="url(#base)" />
        <ellipse cx="230" cy="230" rx="640" ry="520" fill="url(#navy)" />
        <ellipse cx="760" cy="0" rx="420" ry="330" fill="url(#glow)" />
      </svg>
      <Layer className="wave-ribbon">
        <path fill="url(#ribbon)" stroke="#cfe0ff" strokeOpacity=".35" strokeWidth="2" d="M1196 -5 C1090 120 980 230 880 260 C1040 320 1500 260 1680 120 L1680 -5 Z" />
      </Layer>
      <Layer className="wave-deep">
        <path fill="url(#deep)" d="M0 265 C70 420 210 560 420 620 C640 690 900 640 1080 560 C900 760 660 800 480 785 C270 775 110 700 0 620 Z" />
      </Layer>
      <Layer className="wave-fog">
        <path fill="url(#fog)" filter="url(#soft)" opacity=".95" d="M-60 690 C140 830 420 850 720 815 C1050 775 1350 860 1730 640 L1730 1000 L-60 1000 Z" />
      </Layer>
      <Layer className="wave-foam">
        <path fill="#fff" opacity=".35" filter="url(#soft)" d="M-60 850 C300 780 700 960 1100 860 C1400 790 1600 820 1730 780 L1730 1000 L-60 1000 Z" />
      </Layer>
    </div>
  );
}
