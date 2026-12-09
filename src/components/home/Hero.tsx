"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, CheckCircle2, Star } from "lucide-react";

const LightRays = dynamic(() => import("@/components/ui/LightRays"), { ssr: false });

export function Hero() {
  return (
    <div className="bg-[#FAF9FC]">
      <section className="relative w-full min-h-[100svh] flex flex-col justify-center overflow-hidden bg-[#061124] text-white pt-22 sm:pt-24 pb-10 sm:pb-14 rounded-b-[28px] sm:rounded-b-[40px] shadow-[0_24px_60px_-24px_rgba(6,17,36,0.45)]">
        {/* Full-Height React Bits LightRays Atmosphere */}
        <div className="pointer-events-none absolute inset-0 z-0 opacity-85">
          <LightRays
            raysOrigin="top-center"
            raysColor="#ffe4ec"
            raysSpeed={0.9}
            lightSpread={0.62}
            rayLength={2.2}
            fadeDistance={0.92}
            rayDensity={1.15}
            glow={0.62}
            haze={0.28}
            followMouse
            mouseInfluence={0.12}
            opacity={0.72}
          />
        </div>

        {/* Centered Editorial Hero Copy */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-xs">
            <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-[#B91C54] to-[#F97316] text-white text-[10px] font-bold">
              New
            </span>
            <span className="text-slate-200 font-medium">
              Google Places + $0 Map Lead Finder is live
            </span>
            <ArrowRight className="w-3 h-3 text-slate-300" />
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[4.25rem] font-extrabold tracking-tight leading-[1.03] text-white">
            Marketing,{" "}
            <span className="bg-gradient-to-r from-[#FF4D94] via-[#FB7185] to-[#FB923C] bg-clip-text text-transparent">
              untangled.
            </span>
          </h1>

          <p className="text-xs sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Orchestrate official WhatsApp Cloud API, Meta social publishing, Reoon email hygiene, and Lead Finder from one workspace.
          </p>

          <div className="pt-0.5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white hover:bg-slate-100 text-[#061124] text-xs sm:text-sm font-bold shadow-lg shadow-black/25 transition-all"
            >
              <span>Start Free</span>
              <ArrowRight className="w-4 h-4 text-[#B91C54]" />
            </Link>
            <a
              href="#scrolling-dashboard"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/15 text-xs sm:text-sm font-semibold backdrop-blur-md transition-colors"
            >
              <span>See Workspace Tour</span>
            </a>
          </div>

          {/* Social Proof + Verified Pill */}
          <div className="pt-0.5 flex flex-col items-center gap-1.5">
            <div className="flex flex-wrap items-center justify-center gap-2.5 text-[11px] sm:text-xs text-slate-300">
              <div className="flex -space-x-2">
                {["DK", "SK", "RP", "AN"].map((initials, i) => (
                  <div
                    key={initials}
                    className={`w-6 h-6 rounded-full border-2 border-[#061124] flex items-center justify-center text-[9px] font-bold text-white ${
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

        {/* Full Edge-to-Edge Metrivo Channel-Flow Stage (Shifted upward right below hero CTA & crisp unstroked text) */}
        <div className="relative z-10 w-full -mt-2 sm:-mt-3 select-none">
          <div className="relative w-full overflow-hidden">
            <svg
              viewBox="0 0 1440 270"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-[220px] sm:h-[255px] lg:h-[270px] block"
              aria-label="Live campaign stream orchestration from scattered channels into unified delivery"
            >
              <defs>
                <linearGradient id="metrivoOutGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#EC4899" />
                  <stop offset="55%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#10B981" />
                </linearGradient>

                {/* Smooth edge fade-in and early fade-out before convergence (34% -> 42.5%) */}
                <linearGradient id="inputMaskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="black" />
                  <stop offset="7%" stopColor="black" />
                  <stop offset="11.5%" stopColor="white" />
                  <stop offset="34%" stopColor="white" />
                  <stop offset="42.5%" stopColor="black" />
                  <stop offset="100%" stopColor="black" />
                </linearGradient>
                <mask id="inputTextMask">
                  <rect x="0" y="0" width="1440" height="270" fill="url(#inputMaskGrad)" />
                </mask>

                {/* Output mask cleanly starts past center hub right edge */}
                <linearGradient id="outputMaskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="black" />
                  <stop offset="53%" stopColor="black" />
                  <stop offset="56.5%" stopColor="white" />
                  <stop offset="97.5%" stopColor="white" />
                  <stop offset="100%" stopColor="black" />
                </linearGradient>
                <mask id="outputTextMask">
                  <rect x="0" y="0" width="1440" height="270" fill="url(#outputMaskGrad)" />
                </mask>

                {/* 4 full edge-to-edge dramatic curves -> center hub (720, 152) */}
                <path id="track-email" d="M 0 38 C 240 38, 460 130, 690 152" />
                <path id="track-whatsapp" d="M 0 106 C 240 106, 460 142, 690 152" />
                <path id="track-social" d="M 0 174 C 240 174, 460 160, 690 152" />
                <path id="track-leads" d="M 0 242 C 240 242, 460 176, 690 152" />

                {/* Clean edge-to-edge unified curve right */}
                <path id="track-unified" d="M 750 152 C 980 152, 1210 116, 1440 100" />
              </defs>

              {/* Hairline Curves */}
              <use href="#track-email" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.25" />
              <use href="#track-whatsapp" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.25" />
              <use href="#track-social" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.25" />
              <use href="#track-leads" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.25" />

              {/* Unified Output Glowing Track */}
              <use href="#track-unified" fill="none" stroke="url(#metrivoOutGrad)" strokeWidth="2.6" opacity="0.95" />

              {/* Left Channel Labels Positioned Cleanly Above Track Lines */}
              <g className="text-[12px] font-semibold fill-slate-300/90">
                <text x="26" y="25">Email</text>
                <text x="26" y="93">WhatsApp</text>
                <text x="26" y="161">Social</text>
                <text x="26" y="229">Leads</text>
              </g>

              {/* Masked Crisp Unstroked Input Snippets (dy=-8 lifts cleanly above lines, zero broken characters) */}
              <g mask="url(#inputTextMask)">
                <text className="text-[13px] font-medium fill-slate-200/90" dy="-8" letterSpacing="0.01em">
                  <textPath href="#track-email">
                    RE: bounce warning?? • SPF misaligned • CSV_leads_v4 • RE: bounce warning?? •
                    <animate attributeName="startOffset" from="-60%" to="95%" dur="17s" repeatCount="indefinite" />
                  </textPath>
                </text>

                <text className="text-[13px] font-medium fill-slate-200/90" dy="-8" letterSpacing="0.01em">
                  <textPath href="#track-whatsapp">
                    Template rejected again • Opt-out check • Broadcast stalled • Template rejected •
                    <animate attributeName="startOffset" from="-45%" to="95%" dur="19s" repeatCount="indefinite" />
                  </textPath>
                </text>

                <text className="text-[13px] font-medium fill-slate-200/90" dy="-8" letterSpacing="0.01em">
                  <textPath href="#track-social">
                    Who approved the IG Reel caption? • Token expired • Wrong aspect ratio •
                    <animate attributeName="startOffset" from="-55%" to="95%" dur="15s" repeatCount="indefinite" />
                  </textPath>
                </text>

                <text className="text-[13px] font-medium fill-slate-200/90" dy="-8" letterSpacing="0.01em">
                  <textPath href="#track-leads">
                    Unverified MX records • Duplicate CSV contacts • Manual website copy-paste •
                    <animate attributeName="startOffset" from="-35%" to="95%" dur="21s" repeatCount="indefinite" />
                  </textPath>
                </text>
              </g>

              {/* Dual-Phased Immediate Continuous Unified Output Stream */}
              <g mask="url(#outputTextMask)">
                <text className="text-[13.5px] font-semibold fill-white" dy="-9" letterSpacing="0.01em">
                  <textPath href="#track-unified">
                    ✓ Reoon Safe (0.2% bounce) → ✓ WABA Sent → ✓ FB &amp; IG Published → ✓ MX Enriched →
                    <animate attributeName="startOffset" from="-20%" to="100%" dur="16s" repeatCount="indefinite" />
                  </textPath>
                </text>
                <text className="text-[13.5px] font-semibold fill-white" dy="-9" letterSpacing="0.01em">
                  <textPath href="#track-unified">
                    ✓ Reoon Safe (0.2% bounce) → ✓ WABA Sent → ✓ FB &amp; IG Published → ✓ MX Enriched →
                    <animate
                      attributeName="startOffset"
                      from="-140%"
                      to="-20%"
                      dur="16s"
                      repeatCount="indefinite"
                    />
                  </textPath>
                </text>
              </g>
            </svg>

            {/* White-Backed Central Logo Hub positioned at exact SVG convergence (50% x, 56.3% y) */}
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
              style={{ left: "50%", top: "56.3%" }}
            >
              <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-gradient-to-br from-[#B91C54] via-[#EC4899] to-[#F97316] p-[2.5px] shadow-[0_0_44px_rgba(236,72,153,0.65)]">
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
      </section>
    </div>
  );
}
