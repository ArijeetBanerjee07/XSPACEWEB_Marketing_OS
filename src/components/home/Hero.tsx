"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, CheckCircle2, Layers, ShieldCheck, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const LightRays = dynamic(() => import("@/components/ui/LightRays"), { ssr: false });

type HeroVariant = "metrivo" | "cheerio";

const CHEERIO_TRUST_ITEMS = [
  { name: "WhatsApp Cloud API", logo: "/logos/whatsapp.svg" },
  { name: "Facebook Pages", logo: "/logos/facebook.svg" },
  { name: "Instagram Business", logo: "/logos/instagram.svg" },
  { name: "Resend Deliverability", logo: "/logos/resend.svg" },
  { name: "Meta OAuth 2.0", logo: "/logos/meta.svg" },
];

export function Hero() {
  const [variant, setVariant] = useState<HeroVariant>("metrivo");
  const isMetrivo = variant === "metrivo";

  return (
    <section
      className={`relative w-full overflow-hidden transition-colors duration-500 ${
        isMetrivo
          ? "bg-[#061124] text-white pt-26 sm:pt-32 pb-0 border-b border-white/10"
          : "bg-[#FAF9FC] text-[#061124] pt-26 sm:pt-32 pb-0 border-b border-slate-200/80"
      }`}
    >
      {/* Background Atmosphere per Hero Variant */}
      {isMetrivo ? (
        <>
          {/* React Bits Top LightRays Atmosphere */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[560px] z-0 opacity-80">
            <LightRays
              raysOrigin="top-center"
              raysColor="#ffe4ec"
              raysSpeed={0.9}
              lightSpread={0.62}
              rayLength={2.4}
              rayDensity={1.15}
              glow={0.65}
              haze={0.28}
              followMouse
              mouseInfluence={0.12}
              opacity={0.75}
            />
          </div>

          {/* Subtle Rose/Orange Ambient Bottom Hub Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[680px] h-[240px] rounded-full blur-3xl opacity-30"
            style={{
              background:
                "radial-gradient(circle, rgba(236, 72, 153, 0.35) 0%, rgba(249, 115, 22, 0.16) 45%, transparent 72%)",
            }}
          />
        </>
      ) : (
        <>
          {/* Cheerio-style Vertical Fluted Glass Rib Backdrop in GotYourSocials Warm Rose/Peach */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(85% 65% at 15% 15%, rgba(236, 72, 153, 0.14) 0%, transparent 55%), radial-gradient(75% 65% at 88% 20%, rgba(249, 115, 22, 0.14) 0%, transparent 55%), radial-gradient(90% 60% at 50% 95%, rgba(185, 28, 84, 0.10) 0%, transparent 65%), #FAF9FC",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-75"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.65) 0px, rgba(255,255,255,0.12) 26px, rgba(6,17,36,0.03) 50px, rgba(255,255,255,0.7) 52px)",
              backdropFilter: "blur(6px)",
            }}
          />
        </>
      )}

      {/* Subtle Dev Mode Switcher (Top-Right Floating Pill) */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 flex justify-center sm:justify-end mb-4 sm:mb-6">
        <div
          role="group"
          aria-label="Dev Mode Hero Design Switcher"
          className={`inline-flex items-center gap-1.5 p-1 rounded-full backdrop-blur-md border shadow-xs transition-colors ${
            isMetrivo
              ? "bg-white/10 border-white/15 text-slate-200"
              : "bg-white/90 border-slate-200/90 text-slate-600"
          }`}
        >
          <span className="pl-2.5 pr-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Dev Mode
          </span>
          {(
            [
              { id: "metrivo", label: "Metrivo Hero" },
              { id: "cheerio", label: "Cheerio Hero" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setVariant(opt.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                variant === opt.id
                  ? isMetrivo
                    ? "bg-white text-[#061124] shadow-xs"
                    : "bg-[#061124] text-white shadow-xs"
                  : isMetrivo
                  ? "text-slate-300 hover:text-white"
                  : "text-slate-600 hover:text-[#B91C54]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isMetrivo ? (
          <motion.div
            key="metrivo-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10"
          >
            {/* Centered Editorial Hero Copy */}
            <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-5 sm:space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs">
                <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#B91C54] to-[#F97316] text-white text-[10px] font-bold">
                  New
                </span>
                <span className="text-slate-200 font-medium">
                  Google Places + $0 Map Lead Finder is live
                </span>
                <ArrowRight className="w-3 h-3 text-slate-300" />
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[4.75rem] font-extrabold tracking-tight leading-[1.03] text-white">
                Marketing,{" "}
                <span className="bg-gradient-to-r from-[#FF4D94] via-[#FB7185] to-[#FB923C] bg-clip-text text-transparent">
                  untangled.
                </span>
              </h1>

              <p className="text-sm sm:text-lg text-slate-300 max-w-xl mx-auto leading-relaxed">
                Orchestrate official WhatsApp Cloud API, Meta social publishing, Reoon email hygiene, and Lead Finder from one workspace.
              </p>

              <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-100 text-[#061124] text-sm font-bold shadow-lg shadow-black/25 transition-all"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-4 h-4 text-[#B91C54]" />
                </Link>
                <a
                  href="#scrolling-dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 text-sm font-semibold backdrop-blur-md transition-colors"
                >
                  <span>See Workspace Tour</span>
                </a>
              </div>

              {/* Social Trust + Verified Meta Row */}
              <div className="pt-2 flex flex-col items-center gap-2.5">
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
                  <div className="flex -space-x-2">
                    {["DK", "SK", "RP", "AN"].map((initials, i) => (
                      <div
                        key={initials}
                        className={`w-7 h-7 rounded-full border-2 border-[#061124] flex items-center justify-center text-[10px] font-bold text-white ${
                          i === 0
                            ? "bg-[#B91C54]"
                            : i === 1
                            ? "bg-[#EC4899]"
                            : i === 2
                            ? "bg-[#F97316]"
                            : "bg-slate-700"
                        }`}
                      >
                        {initials}
                      </div>
                    ))}
                  </div>
                  <span className="font-medium">Trusted by 500+ growth teams</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-400">
                    {[0, 1, 2, 3, 4].map((n) => (
                      <Star key={n} className="w-3 h-3 fill-amber-400" />
                    ))}
                  </span>
                  <span className="text-slate-400">4.9 rating</span>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#B91C54]/30 to-[#F97316]/25 border border-pink-400/30 text-[11px] font-semibold text-pink-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#FB923C]" />
                  <span>Verified Meta OAuth 2.0 &amp; Cloud API</span>
                </div>
              </div>
            </div>

            {/* Signature Metrivo Converging Channel-Flow SVG Stage (Zero overlapping labels or hub collisions) */}
            <div className="relative w-full max-w-[1440px] mx-auto mt-6 sm:mt-8 pb-8 sm:pb-12 select-none">
              <div className="px-6 sm:px-12 flex items-center justify-between text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                <span>Before GotYourSocials</span>
                <span>With GotYourSocials</span>
              </div>

              <div className="relative w-full overflow-hidden">
                <svg
                  viewBox="0 0 1440 280"
                  preserveAspectRatio="xMidYMid slice"
                  className="w-full h-[210px] sm:h-[260px] block"
                  aria-label="Live campaign stream orchestration from scattered channels into unified delivery"
                >
                  <defs>
                    <linearGradient id="metrivoOutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#EC4899" />
                      <stop offset="55%" stopColor="#F97316" />
                      <stop offset="100%" stopColor="#10B981" />
                    </linearGradient>

                    {/* Alpha Mask for Input Text: fades in cleanly AFTER left pills (x>120) and fades out BEFORE convergence (x<640) */}
                    <linearGradient id="inputMaskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="black" />
                      <stop offset="9%" stopColor="black" />
                      <stop offset="15%" stopColor="white" />
                      <stop offset="40%" stopColor="white" />
                      <stop offset="46.5%" stopColor="black" />
                      <stop offset="100%" stopColor="black" />
                    </linearGradient>
                    <mask id="inputTextMask">
                      <rect x="0" y="0" width="1440" height="280" fill="url(#inputMaskGrad)" />
                    </mask>

                    {/* Alpha Mask for Output Text: fades in cleanly AFTER center hub (x>760) */}
                    <linearGradient id="outputMaskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="black" />
                      <stop offset="53%" stopColor="black" />
                      <stop offset="57%" stopColor="white" />
                      <stop offset="95%" stopColor="white" />
                      <stop offset="100%" stopColor="black" />
                    </linearGradient>
                    <mask id="outputTextMask">
                      <rect x="0" y="0" width="1440" height="280" fill="url(#outputMaskGrad)" />
                    </mask>

                    {/* Well-spaced 4 converging curves from left -> center hub (720, 152) */}
                    <path id="track-email" d="M 105 34 C 310 34, 490 132, 688 152" />
                    <path id="track-whatsapp" d="M 105 104 C 310 104, 490 144, 688 152" />
                    <path id="track-social" d="M 105 174 C 310 174, 490 158, 688 152" />
                    <path id="track-leads" d="M 105 244 C 310 244, 490 172, 688 152" />

                    {/* Clean single output curve from center hub right edge (754, 152) -> far right */}
                    <path id="track-unified" d="M 754 152 C 970 152, 1200 118, 1450 104" />
                  </defs>

                  {/* Subdued Track Hairlines */}
                  <use href="#track-email" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
                  <use href="#track-whatsapp" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
                  <use href="#track-social" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
                  <use href="#track-leads" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />

                  {/* Unified Right Output Glowing Line */}
                  <use href="#track-unified" fill="none" stroke="url(#metrivoOutGrad)" strokeWidth="2.5" opacity="0.92" />

                  {/* Clean Left Channel Labels (Safely outside masked text area!) */}
                  <g className="text-[12px] font-semibold fill-slate-300">
                    <text x="28" y="38">Email</text>
                    <text x="28" y="108">WhatsApp</text>
                    <text x="28" y="178">Social</text>
                    <text x="28" y="248">Leads</text>
                  </g>

                  {/* Masked Non-Overlapping Input Text Streams */}
                  <g mask="url(#inputTextMask)">
                    <text className="text-[12.5px] font-medium fill-slate-300/85" dy="-9">
                      <textPath href="#track-email" startOffset="-60%">
                        RE: bounce warning?? • SPF misaligned • CSV_leads_v4 • RE: bounce warning?? •
                        <animate attributeName="startOffset" from="-80%" to="100%" dur="18s" repeatCount="indefinite" />
                      </textPath>
                    </text>

                    <text className="text-[12.5px] font-medium fill-slate-300/85" dy="-9">
                      <textPath href="#track-whatsapp" startOffset="-25%">
                        Template rejected again • Check opt-out sheet • Broadcast stalled •
                        <animate attributeName="startOffset" from="-75%" to="100%" dur="20s" repeatCount="indefinite" />
                      </textPath>
                    </text>

                    <text className="text-[12.5px] font-medium fill-slate-300/85" dy="-9">
                      <textPath href="#track-social" startOffset="-50%">
                        Who approved the IG Reel caption? • Token expired • Wrong crop •
                        <animate attributeName="startOffset" from="-70%" to="100%" dur="16s" repeatCount="indefinite" />
                      </textPath>
                    </text>

                    <text className="text-[12.5px] font-medium fill-slate-300/85" dy="-9">
                      <textPath href="#track-leads" startOffset="-10%">
                        Unverified MX records • Duplicate contacts imported • Manual copy-paste •
                        <animate attributeName="startOffset" from="-80%" to="100%" dur="22s" repeatCount="indefinite" />
                      </textPath>
                    </text>
                  </g>

                  {/* Masked Clean Right Unified Outcome Stream */}
                  <g mask="url(#outputTextMask)">
                    <text className="text-[13px] font-semibold fill-white" dy="-10">
                      <textPath href="#track-unified" startOffset="-20%">
                        ✓ Reoon Safe (0.2% bounce) → ✓ WABA Broadcast Delivered → ✓ FB &amp; IG Published → ✓ Domain MX Enriched →
                        <animate attributeName="startOffset" from="-75%" to="100%" dur="18s" repeatCount="indefinite" />
                      </textPath>
                    </text>
                  </g>
                </svg>

                {/* Central White-Backed Logo Emblem Hub positioned cleanly at exact SVG convergence (50% x, 54.3% y) */}
                <div
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                  style={{ left: "50%", top: "54.3%" }}
                >
                  <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-gradient-to-br from-[#B91C54] via-[#EC4899] to-[#F97316] p-[2.5px] shadow-[0_0_44px_rgba(236,72,153,0.6)]">
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center p-2.5 shadow-inner">
                      <img
                        src="/brand/logo-mark.png"
                        alt="GotYourSocials Orchestration Core"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="cheerio-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 text-center pt-4"
          >
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#061124] leading-[1.08] max-w-3xl mx-auto">
              Growth automation that drives{" "}
              <span className="text-gradient-brand">real business outcomes</span>
            </h1>

            <p className="mt-5 text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Put customer acquisition and engagement on autopilot with GotYourSocials. Coordinate
              WhatsApp Cloud API, Facebook &amp; Instagram, Reoon verification, and Lead Finder in one workspace.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#B91C54] via-[#EC4899] to-[#F97316] hover:opacity-95 text-white text-sm font-bold shadow-lg shadow-pink-500/20 transition-all"
              >
                <span>Try GotYourSocials Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#workflows"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/90 hover:bg-white text-[#061124] border border-slate-200/90 text-sm font-semibold shadow-xs transition-colors"
              >
                <Layers className="w-4 h-4 text-[#B91C54]" />
                <span>Explore Workflows</span>
              </a>
            </div>

            <div className="mt-10">
              <p className="text-xs font-semibold text-slate-500 tracking-wide">
                Connected with official delivery infrastructure
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-6 sm:gap-10">
                {CHEERIO_TRUST_ITEMS.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-2 opacity-75 hover:opacity-100 transition-opacity"
                  >
                    <img
                      src={item.logo}
                      alt={item.name}
                      className="w-5 h-5 object-contain"
                    />
                    <span className="text-xs font-bold text-[#061124] tracking-tight">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-10 max-w-4xl mx-auto rounded-t-3xl bg-white/95 border border-b-0 border-slate-200/90 shadow-[0_-10px_40px_rgba(6,17,36,0.08)] p-4 sm:p-6 pb-0 overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4 text-left">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-1">
                    <img src="/brand/logo-mark.png" alt="" className="w-full h-full object-contain" />
                  </div>
                  <span className="text-xs font-bold text-[#061124]">Workspace Command Center</span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B91C54] bg-[#FDF2F6] px-2.5 py-0.5 rounded-full border border-pink-200">
                  <ShieldCheck className="w-3 h-3" />
                  Live Workspace Sync
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left pb-6">
                <div className="p-4 rounded-2xl bg-[#FAF9FC] border border-slate-200/80">
                  <div className="text-xs font-bold text-[#061124]">Omnichannel Meta &amp; WhatsApp</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    WABA templates + scheduled IG/FB publishing active
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-[#FAF9FC] border border-slate-200/80">
                  <div className="text-xs font-bold text-[#061124]">Lead Finder + Reoon Hygiene</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    $0 OSM Map Scanner + MX/SMTP verification ready
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
