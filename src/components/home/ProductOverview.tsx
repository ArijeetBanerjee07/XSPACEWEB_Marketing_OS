"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Sparkles, ShieldCheck } from "lucide-react";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const STYLES = `
@keyframes gys-halo { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.08); opacity: 0.55; } }
@keyframes gys-float { 0%, 100% { transform: translateY(0) rotate(var(--gys-r, 0deg)); } 50% { transform: translateY(-7px) rotate(calc(var(--gys-r, 0deg) + 4deg)); } }
@keyframes gys-dash { from { stroke-dashoffset: 116; } to { stroke-dashoffset: 0; } }
@keyframes gys-breathe { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.05); opacity: 0.82; } }
@keyframes gys-cursor {
  0% { transform: translate(116px, 82px); opacity: 0; }
  12% { opacity: 1; }
  38%, 42% { transform: translate(46px, 8px) scale(1); }
  46% { transform: translate(46px, 8px) scale(0.84); }
  52%, 68% { transform: translate(46px, 8px) scale(1); opacity: 1; }
  100% { transform: translate(122px, 74px); opacity: 0; }
}
@keyframes gys-press { 0%, 43% { transform: scale(1); } 47% { transform: scale(0.95); } 57%, 100% { transform: scale(1); } }
@keyframes gys-ripple { 0%, 45% { transform: scale(1); opacity: 0; } 47% { opacity: 0.55; } 74%, 100% { transform: scale(1.32, 1.85); opacity: 0; } }
.gys-bento-root [data-gys-anim] { animation-play-state: paused; }
.gys-bento-root[data-inview="true"] [data-gys-anim] { animation-play-state: running; }
.gys-origin { transform-box: fill-box; transform-origin: center; }
@media (prefers-reduced-motion: reduce) {
  .gys-bento-root [data-gys-anim] { animation: none !important; }
  .gys-bento-root [data-gys-enter] { transition: none !important; }
}
`;

const CHANNEL_TILES = [
  { name: "WhatsApp Cloud API", logo: "/logos/whatsapp.svg" },
  { name: "Facebook Pages", logo: "/logos/facebook.svg" },
  { name: "Instagram Business", logo: "/logos/instagram.svg" },
  { name: "Resend Email", logo: "/logos/resend.svg" },
  { name: "Reoon Hygiene", logo: "/logos/gmail.svg" },
  { name: "Cloudinary CDN", logo: "/logos/cloudinary.svg" },
];

const TILE_SIZE = 54;
const TILE_STEP = 92;

function BrandHubTile({ size = 84, radius = 24 }: { size?: number; radius?: number }) {
  return (
    <div
      className="relative flex items-center justify-center border border-white/30"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: "linear-gradient(145deg, #EC4899 0%, #F97316 100%)",
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -2px 8px rgba(6,17,36,0.28), 0 14px 28px -10px rgba(236,72,153,0.48)",
      }}
    >
      <img
        src="/brand/logo-mark-white.png"
        alt="GotYourSocials"
        loading="lazy"
        decoding="async"
        className="w-[54%] h-[54%] object-contain"
      />
    </div>
  );
}

/* 1. Connected Channels Carousel (21st.dev Animated Bento pattern) */
function ConnectArt() {
  const n = CHANNEL_TILES.length;
  const keyframes = useMemo(() => {
    let kf = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 100;
      const b = ((i + 0.6) / n) * 100;
      kf += `${a.toFixed(3)}%, ${b.toFixed(3)}% { transform: translateX(${-i * TILE_STEP}px); } `;
    }
    kf += `100% { transform: translateX(${-n * TILE_STEP}px); }`;
    return `@keyframes gys-track { ${kf} }`;
  }, [n]);

  const repeated = [...CHANNEL_TILES, ...CHANNEL_TILES, ...CHANNEL_TILES, ...CHANNEL_TILES];
  const mask =
    "linear-gradient(90deg, transparent 0%, #000 16%, #000 calc(50% - 66px), transparent calc(50% - 56px), transparent calc(50% + 56px), #000 calc(50% + 66px), #000 84%, transparent 100%)";

  return (
    <div className="relative h-56 w-full overflow-hidden">
      <style>{keyframes}</style>
      <div className="absolute inset-0" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <div
          className="absolute left-1/2 top-1/2"
          style={{ marginLeft: -(n * TILE_STEP + TILE_SIZE / 2), marginTop: -TILE_SIZE / 2 }}
        >
          <div
            data-gys-anim
            className="flex items-center"
            style={{
              gap: TILE_STEP - TILE_SIZE,
              animation: `gys-track ${n * 1.9}s cubic-bezier(.7,0,.25,1) infinite`,
            }}
          >
            {repeated.map((tile, i) => (
              <div
                key={`${tile.name}-${i}`}
                className="flex shrink-0 items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-xs p-2.5"
                style={{ width: TILE_SIZE, height: TILE_SIZE }}
                title={tile.name}
              >
                <img src={tile.logo} alt={tile.name} loading="lazy" decoding="async" className="w-7 h-7 object-contain" />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span
          data-gys-anim
          className="absolute left-1/2 top-1/2 -ml-[64px] -mt-[64px] h-[128px] w-[128px] rounded-[34px] bg-pink-500/10"
          style={{ animation: "gys-halo 3.2s ease-in-out infinite" }}
        />
        <span
          data-gys-anim
          className="absolute left-1/2 top-1/2 -ml-[52px] -mt-[52px] h-[104px] w-[104px] rounded-[28px] bg-orange-500/15"
          style={{ animation: "gys-halo 3.2s ease-in-out 0.35s infinite" }}
        />
        <BrandHubTile size={82} radius={22} />
      </div>
    </div>
  );
}

/* 2. Deliverability & Channel Score Gauge (21st.dev GaugeArt pattern) */
const GAUGE = { cx: 130, cy: 132, r: 92, segments: 5 };

function gaugePoint(deg: number, r: number) {
  const a = (deg * Math.PI) / 180;
  return [
    Number((GAUGE.cx + r * Math.cos(a)).toFixed(2)),
    Number((GAUGE.cy + r * Math.sin(a)).toFixed(2)),
  ] as const;
}

function useTween(target: number, ms = 900) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / ms, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      current.current = from + (target - from) * eased;
      setValue(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

const GAUGE_STATES = [
  { ratio: 0.94, score: 99.4, label: "Reoon Hygiene" },
  { ratio: 0.88, score: 98.8, label: "SPF / DKIM / DMARC" },
  { ratio: 0.96, score: 99.6, label: "WABA Delivery" },
];

function GaugeArt({ stepIndex }: { stepIndex: number }) {
  const current = GAUGE_STATES[stepIndex % GAUGE_STATES.length];
  const shownScore = useTween(current.score);
  const span = 180 / GAUGE.segments;
  const fade = "linear-gradient(to bottom, #000 66%, transparent 98%)";
  const shades = ["#FDE68A", "#FDBA74", "#FB923C", "#F472B6", "#DB2777"];

  return (
    <div className="relative h-56 w-full overflow-hidden">
      <div className="absolute left-5 top-4 flex items-center gap-1.5 text-xs font-semibold text-[#061124]">
        <ShieldCheck className="w-4 h-4 text-[#DB2777]" />
        <span>{current.label}</span>
      </div>
      <div className="absolute right-5 top-4 rounded-full bg-pink-50 border border-pink-200/80 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#DB2777]">
        {shownScore.toFixed(1)}%
      </div>

      <div
        className="absolute inset-x-0 bottom-0 flex justify-center"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        <svg viewBox="0 0 260 150" className="w-[270px] max-w-[92%] text-[#061124]" aria-hidden>
          {shades.map((color, i) => {
            const a0 = 180 + i * span + 1.4;
            const a1 = 180 + (i + 1) * span - 1.4;
            const [x0, y0] = gaugePoint(a0, GAUGE.r);
            const [x1, y1] = gaugePoint(a1, GAUGE.r);
            const lit = current.ratio * GAUGE.segments > i + 0.15;
            return (
              <path
                key={i}
                d={`M${x0} ${y0} A${GAUGE.r} ${GAUGE.r} 0 0 1 ${x1} ${y1}`}
                fill="none"
                strokeWidth="28"
                style={{
                  stroke: color,
                  opacity: lit ? 1 : 0.28,
                  transition: "opacity 0.6s ease",
                }}
              />
            );
          })}

          <path
            d={`M${GAUGE.cx - 70} ${GAUGE.cy} A70 70 0 0 1 ${GAUGE.cx + 70} ${GAUGE.cy} Z`}
            fill="#F8FAFC"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
          {Array.from({ length: 13 }, (_, i) => {
            const [x0, y0] = gaugePoint(180 + i * 15, 62);
            const [x1, y1] = gaugePoint(180 + i * 15, i % 3 === 0 ? 54 : 58);
            return (
              <line
                key={i}
                x1={x0}
                y1={y0}
                x2={x1}
                y2={y1}
                stroke="#061124"
                strokeOpacity={i % 3 === 0 ? 0.35 : 0.16}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            );
          })}
          <path
            d={`M${GAUGE.cx - 34} ${GAUGE.cy} A34 34 0 0 1 ${GAUGE.cx + 34} ${GAUGE.cy} Z`}
            fill="#FFFFFF"
            stroke="#E2E8F0"
            strokeWidth="1"
          />

          <g transform={`translate(${GAUGE.cx} ${GAUGE.cy})`}>
            <g
              style={{
                transform: `rotate(${-90 + current.ratio * 180}deg)`,
                transition: "transform 1.1s cubic-bezier(.3,1.4,.5,1)",
              }}
            >
              <path d="M-4.5 0 L-1 -80 Q0 -84 1 -80 L4.5 0 Z" fill="#061124" />
            </g>
            <circle r="8.5" fill="#FFFFFF" stroke="#061124" strokeWidth="3" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* 3. Interactive Cursor Action Card (21st.dev ActionArt pattern) */
function ActionArt() {
  const loop = "4.4s";
  return (
    <div className="relative h-56 w-full flex items-center justify-center overflow-hidden">
      <span
        data-gys-anim
        className="absolute h-10 w-44 translate-y-7 rounded-full blur-xl bg-pink-500/25"
        style={{ animation: "gys-breathe 4.4s ease-in-out infinite" }}
      />
      <div className="relative">
        <span
          data-gys-anim
          className="absolute inset-0 rounded-full border-2 border-[#EC4899]"
          style={{ animation: `gys-ripple ${loop} ease-out infinite` }}
        />
        <div
          data-gys-anim
          className="relative inline-flex select-none items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
          style={{
            background: "linear-gradient(135deg, #061124 0%, #DB2777 65%, #F97316 100%)",
            animation: `gys-press ${loop} ease-in-out infinite`,
          }}
        >
          <svg
            viewBox="0 0 20 20"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden
          >
            <rect x="3.5" y="2.5" width="13" height="15" rx="2.5" />
            <path d="M7 7h6M7 10.5h6M7 14h3.5" strokeLinecap="round" />
          </svg>
          Export CSV Report
        </div>
        <svg
          data-gys-anim
          viewBox="0 0 24 24"
          className="absolute left-1/2 top-1/2 h-6 w-6"
          style={{
            animation: `gys-cursor ${loop} cubic-bezier(.5,0,.2,1) infinite`,
            filter: "drop-shadow(0 3px 5px rgba(6,17,36,0.28))",
            transformOrigin: "2px 2px",
          }}
          aria-hidden
        >
          <path
            d="M4 2.5 19.5 11l-6.8 1.9L10 19.8z"
            fill="#061124"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/* 4. Rising Verified Channel Badges & Enriched Contact Strip (21st.dev AssetsArt pattern) */
const CHANNEL_COINS = [
  { x: -130, y: -92, size: 42, logo: "/logos/whatsapp.svg", r: -10, d: 4.6 },
  { x: -72, y: -136, size: 38, logo: "/logos/facebook.svg", r: 7, d: 5.2 },
  { x: 0, y: -128, size: 46, logo: "/logos/instagram.svg", r: -4, d: 4.9 },
  { x: 74, y: -138, size: 40, logo: "/logos/resend.svg", r: 9, d: 4.4 },
  { x: 132, y: -94, size: 38, logo: "/logos/cloudinary.svg", r: -7, d: 5.4 },
];

function VerifiedContactsArt({ seen }: { seen: boolean }) {
  return (
    <div className="relative h-64 w-full overflow-hidden">
      {/* Soft radial rings */}
      <div
        data-gys-anim
        className="absolute inset-0 pointer-events-none"
        style={{ animation: "gys-breathe 6s ease-in-out infinite", transformOrigin: "50% 100%" }}
      >
        <span className="absolute bottom-0 left-1/2 h-[360px] w-[360px] -translate-x-1/2 translate-y-1/2 rounded-full bg-pink-500/8" />
        <span className="absolute bottom-0 left-1/2 h-[270px] w-[270px] -translate-x-1/2 translate-y-1/2 rounded-full bg-orange-500/10" />
        <span className="absolute bottom-0 left-1/2 h-[180px] w-[180px] -translate-x-1/2 translate-y-1/2 rounded-full bg-white border border-slate-200/80" />
      </div>

      {/* Floating channel icons rising out of the CRM hub */}
      <div className="absolute bottom-0 left-1/2 z-10">
        {CHANNEL_COINS.map((coin, i) => (
          <div
            key={coin.logo}
            data-gys-enter
            className="absolute"
            style={{
              left: coin.x - coin.size / 2,
              top: coin.y - coin.size / 2,
              width: coin.size,
              height: coin.size,
              opacity: seen ? 1 : 0,
              transform: seen
                ? "translate(0, 0) scale(1)"
                : `translate(${-coin.x * 0.7}px, ${-coin.y - 10}px) scale(0.3)`,
              transition: `transform 0.9s cubic-bezier(.3,1.45,.5,1) ${0.25 + i * 0.08}s, opacity 0.4s ease ${0.25 + i * 0.08}s`,
            }}
          >
            <div
              data-gys-anim
              className="flex h-full w-full items-center justify-center rounded-2xl bg-white border border-slate-200/90 shadow-md p-2"
              style={{
                ["--gys-r" as string]: `${coin.r}deg`,
                animation: `gys-float ${coin.d}s ease-in-out ${-i * 0.7}s infinite`,
              }}
            >
              <img src={coin.logo} alt="" loading="lazy" decoding="async" className="w-full h-full object-contain" aria-hidden />
            </div>
          </div>
        ))}
      </div>

      {/* Foreground Enriched Contact Cards Preview */}
      <div className="absolute inset-x-4 bottom-3 z-20 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto">
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200 shadow-sm">
          <div className="min-w-0">
            <p className="font-bold text-xs text-[#061124] truncate">Ananya Verma</p>
            <p className="text-[10px] text-slate-500 font-mono truncate">ananya@dravanta.com</p>
          </div>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
            Valid • MX OK
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200 shadow-sm">
          <div className="min-w-0">
            <p className="font-bold text-xs text-[#061124] truncate">Rohan Mehta</p>
            <p className="text-[10px] text-slate-500 font-mono truncate">+91 98204 •••••</p>
          </div>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-pink-50 text-[#DB2777] border border-pink-200 shrink-0">
            Opted-In • WA
          </span>
        </div>
      </div>
    </div>
  );
}

/* 5. Deterministic Data & Channel Flow Diagram (21st.dev FlowArt + AnimatedBeam pattern) */
const FLOW_STREAMS: Array<{
  chip: { x: number; y: number; w: number; label: string; color: string };
  d: string;
  dot: [number, number];
}> = [
  {
    chip: { x: 20, y: 40, w: 112, label: "WhatsApp WABA", color: "#10B981" },
    d: "M132 52H154Q164 52 164 62V86Q164 96 174 96H196",
    dot: [132, 52],
  },
  {
    chip: { x: 318, y: 26, w: 112, label: "Meta Social", color: "#EC4899" },
    d: "M318 38H302Q292 38 292 48V78Q292 88 282 88H264",
    dot: [318, 38],
  },
  {
    chip: { x: 344, y: 96, w: 96, label: "Resend SMTP", color: "#061124" },
    d: "M344 108H264",
    dot: [344, 108],
  },
  {
    chip: { x: 318, y: 162, w: 110, label: "CSV Analytics", color: "#F97316" },
    d: "M318 174H302Q292 174 292 164V138Q292 128 282 128H264",
    dot: [318, 174],
  },
  {
    chip: { x: 30, y: 152, w: 102, label: "Reoon Hygiene", color: "#8B5CF6" },
    d: "M132 164H154Q164 164 164 154V132Q164 122 174 122H196",
    dot: [132, 164],
  },
];

function FlowArt() {
  const gradId = useId();
  return (
    <div className="relative h-64 w-full flex items-center justify-center px-3 overflow-hidden">
      <svg viewBox="0 0 460 210" className="w-full max-w-[480px] text-[#061124]" aria-hidden>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#F97316" />
          </linearGradient>
        </defs>

        {FLOW_STREAMS.map((item, i) => (
          <g key={item.chip.label}>
            <path
              d={item.d}
              fill="none"
              stroke="#CBD5E1"
              strokeOpacity="0.7"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              data-gys-anim
              d={item.d}
              fill="none"
              pathLength={100}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="14 100"
              style={{
                stroke: i % 2 === 0 ? "#EC4899" : "#F97316",
                animation: `gys-dash ${2.4 + (i % 3) * 0.45}s linear ${-i * 0.55}s infinite`,
              }}
            />
            <circle
              cx={item.dot[0]}
              cy={item.dot[1]}
              r="3"
              fill="#FFFFFF"
              stroke="#94A3B8"
              strokeWidth="1.5"
            />
          </g>
        ))}

        {FLOW_STREAMS.map((item) => (
          <g key={`chip-${item.chip.label}`}>
            <rect
              x={item.chip.x}
              y={item.chip.y}
              width={item.chip.w}
              height="24"
              rx="12"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1"
            />
            <rect
              x={item.chip.x}
              y={item.chip.y}
              width={item.chip.w}
              height="24"
              rx="12"
              fill={item.chip.color}
              fillOpacity="0.10"
            />
            <text
              x={item.chip.x + item.chip.w / 2}
              y={item.chip.y + 12.5}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="10.5"
              fontWeight="600"
              fill={item.chip.color}
            >
              {item.chip.label}
            </text>
          </g>
        ))}

        <rect
          data-gys-anim
          x="184"
          y="62"
          width="92"
          height="92"
          rx="26"
          className="gys-origin"
          fill="#EC4899"
          fillOpacity="0.12"
          style={{ animation: "gys-halo 3.2s ease-in-out infinite" }}
        />
        <rect x="196" y="74" width="68" height="68" rx="19" fill={`url(#${gradId})`} />
        <rect x="196.5" y="74.5" width="67" height="67" rx="18.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.45" />
        <foreignObject x="196" y="74" width="68" height="68">
          <div className="flex h-full w-full items-center justify-center">
            <img
              src="/brand/logo-mark-white.png"
              alt="GotYourSocials"
              className="w-9 h-9 object-contain"
            />
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}

export function ProductOverview() {
  const rootRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [seen, setSeen] = useState(false);
  const [gaugeStep, setGaugeStep] = useState(0);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const timer = window.setInterval(() => {
      setGaugeStep((prev) => (prev + 1) % GAUGE_STATES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [inView]);

  return (
    <section
      id="overview"
      ref={rootRef}
      data-inview={inView ? "true" : "false"}
      className="gys-bento-root relative py-24 md:py-32 bg-[#F8FAFC] border-b border-slate-200/80"
    >
      <style>{STYLES}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
          <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
            ONE CONNECTED MARKETING WORKSPACE
          </GradientBadge>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight mb-4 leading-tight">
            Stop Managing Tools. <br className="hidden sm:inline" />
            <span className="text-gradient-brand">Start Managing Growth.</span>
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            GotYourSocials unites Meta WhatsApp Cloud API, Facebook &amp; Instagram publishing,
            Reoon email hygiene, enrichment, and reports in one focused workspace.
          </p>
        </ScrollReveal>

        {/* 5-Card Animated Bento Showcase (Adapted from 21st.dev Animated Bento Features) */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
          {/* Card 1: Every Channel Connected */}
          <SpotlightCard
            spotlightColor="rgba(236, 72, 153, 0.09)"
            borderGlow="rgba(249, 115, 22, 0.30)"
            className="md:col-span-2 rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="bg-slate-50/70 border-b border-slate-200/70">
              <ConnectArt />
            </div>
            <div className="p-6">
              <h3 className="text-base font-bold text-[#061124] mb-1.5">
                Every Channel, Connected
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                WhatsApp Cloud API, Meta Social, Resend SMTP, and Cloudinary media linked with encrypted OAuth tokens.
              </p>
            </div>
          </SpotlightCard>

          {/* Card 2: Deliverability & Engagement Live */}
          <SpotlightCard
            spotlightColor="rgba(249, 115, 22, 0.09)"
            borderGlow="rgba(236, 72, 153, 0.30)"
            className="md:col-span-2 rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="bg-slate-50/70 border-b border-slate-200/70">
              <GaugeArt stepIndex={gaugeStep} />
            </div>
            <div className="p-6">
              <h3 className="text-base font-bold text-[#061124] mb-1.5">
                Deliverability That Holds Up
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Pre-send Reoon hygiene, SPF/DKIM/DMARC DNS scoring, and live WABA read metrics before every launch.
              </p>
            </div>
          </SpotlightCard>

          {/* Card 3: Cursor One-Click Action */}
          <SpotlightCard
            spotlightColor="rgba(236, 72, 153, 0.09)"
            borderGlow="rgba(249, 115, 22, 0.30)"
            className="md:col-span-2 rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="bg-slate-50/70 border-b border-slate-200/70">
              <ActionArt />
            </div>
            <div className="p-6">
              <h3 className="text-base font-bold text-[#061124] mb-1.5">
                Reports in One Click
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Export client-ready CSV campaign summaries and verification audits cleanly without spreadsheet cleanup.
              </p>
            </div>
          </SpotlightCard>

          {/* Card 4: Verified Contact Profiles */}
          <SpotlightCard
            spotlightColor="rgba(249, 115, 22, 0.09)"
            borderGlow="rgba(236, 72, 153, 0.30)"
            className="md:col-span-3 rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="bg-slate-50/70 border-b border-slate-200/70">
              <VerifiedContactsArt seen={seen} />
            </div>
            <div className="p-6 sm:p-7">
              <h3 className="text-lg font-bold text-[#061124] mb-1.5">
                Enriched &amp; Consent-Guarded Contacts
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Normalize corporate domains, MX status, E.164 WhatsApp numbers, and opt-in status side by side in your CRM.
              </p>
            </div>
          </SpotlightCard>

          {/* Card 5: Deterministic Data Flow */}
          <SpotlightCard
            spotlightColor="rgba(236, 72, 153, 0.09)"
            borderGlow="rgba(249, 115, 22, 0.30)"
            className="md:col-span-3 rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow"
          >
            <div className="bg-slate-50/70 border-b border-slate-200/70">
              <FlowArt />
            </div>
            <div className="p-6 sm:p-7">
              <h3 className="text-lg font-bold text-[#061124] mb-1.5">
                Syncs Across Every Touchpoint
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Approved templates, scheduled Meta posts, Resend email broadcasts, and webhook statuses feed one live analytics view.
              </p>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
