"use client";

import React from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const LightRays = dynamic(() => import("@/components/ui/LightRays"), { ssr: false });

export function Hero() {
  return (
    <div className="bg-[#FAF9FC]">
      <section
        style={{
          background:
            "radial-gradient(75% 60% at 50% 0%, #FFF0F5 0%, #FAF9FC 58%, #F5F2F8 100%)",
        }}
        className="relative w-full min-h-[100svh] flex flex-col justify-center overflow-hidden pt-24 sm:pt-26 pb-10 sm:pb-12 rounded-b-[28px] sm:rounded-b-[40px] border-b border-slate-200/80 shadow-[0_20px_50px_-24px_rgba(6,17,36,0.12)]"
      >
        {/* Blush Ivory LightRays Atmosphere */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <LightRays
            raysOrigin="top-center"
            raysColor="#be185d"
            lightMode={true}
            raysSpeed={0.85}
            lightSpread={0.62}
            rayLength={2.2}
            fadeDistance={0.92}
            rayDensity={1.1}
            glow={0.55}
            haze={0.22}
            followMouse
            mouseInfluence={0.1}
            intensity={0.85}
            opacity={0.42}
          />
        </div>

        {/* Centered Editorial Hero Copy */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-3.5 sm:space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/95 border border-pink-200/80 text-[#061124] shadow-2xs text-xs">
            <span className="px-2 py-0.5 rounded-full bg-[#EF4444] text-white text-[10px] font-bold">
              New
            </span>
            <span className="font-medium">
              Google Places + $0 Map Lead Finder is live
            </span>
            <ArrowRight className="w-3 h-3 text-slate-400" />
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[4.25rem] font-extrabold tracking-tight leading-[1.03] text-[#061124]">
            Marketing, <span className="text-[#E11D48]">untangled.</span>
          </h1>

          <p className="text-xs sm:text-base max-w-2xl mx-auto leading-relaxed text-slate-600">
            Marketing Without Multitasking. Manage WhatsApp, Social Media, Email Campaigns, and Lead Generation — all from one unified workspace.
          </p>

          <div className="pt-0.5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold bg-[#061124] hover:bg-[#0D1E3B] text-white shadow-lg shadow-[#061124]/15 transition-all"
            >
              <span>Start Free</span>
              <ArrowRight className="w-4 h-4 text-[#FB7185]" />
            </Link>
            <a
              href="#scrolling-dashboard"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-semibold bg-white/95 hover:bg-white text-[#061124] border border-slate-200/90 shadow-2xs transition-colors"
            >
              <span>See Workspace Tour</span>
            </a>
          </div>

          {/* Verified Pill */}
          <div className="pt-1 flex justify-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF2F6] border border-pink-200/90 text-[11px] font-semibold text-[#9D174D]">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verified Meta OAuth 2.0 &amp; Cloud API</span>
            </div>
          </div>
        </div>

        {/* Full Edge-to-Edge Metrivo Channel-Flow Stage (Blush Ivory High Contrast) */}
        <div className="relative z-10 w-full -mt-2 sm:-mt-3 select-none">
          <div className="relative w-full overflow-hidden">
            <svg
              viewBox="0 0 1440 270"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-[215px] sm:h-[250px] lg:h-[265px] block"
              aria-label="Live campaign stream orchestration from scattered channels into unified delivery"
            >
              <defs>
                <linearGradient id="metrivoOutGradLight" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#E11D48" />
                  <stop offset="55%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#059669" />
                </linearGradient>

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

                <path id="track-email" d="M 0 38 C 240 38, 460 130, 690 152" />
                <path id="track-whatsapp" d="M 0 106 C 240 106, 460 142, 690 152" />
                <path id="track-social" d="M 0 174 C 240 174, 460 160, 690 152" />
                <path id="track-leads" d="M 0 242 C 240 242, 460 176, 690 152" />
                <path id="track-unified" d="M 750 152 C 980 152, 1210 116, 1440 100" />
              </defs>

              {/* Hairline Curves */}
              <use href="#track-email" fill="none" stroke="rgba(6, 17, 36, 0.16)" strokeWidth="1.35" />
              <use href="#track-whatsapp" fill="none" stroke="rgba(6, 17, 36, 0.16)" strokeWidth="1.35" />
              <use href="#track-social" fill="none" stroke="rgba(6, 17, 36, 0.16)" strokeWidth="1.35" />
              <use href="#track-leads" fill="none" stroke="rgba(6, 17, 36, 0.16)" strokeWidth="1.35" />

              {/* Unified Output Glowing Track */}
              <use
                href="#track-unified"
                fill="none"
                stroke="url(#metrivoOutGradLight)"
                strokeWidth="2.8"
                opacity="0.95"
              />

              {/* Crisp Left Channel Labels */}
              <g className="text-[12px] font-bold" fill="#0F172A">
                <text x="26" y="25">Email</text>
                <text x="26" y="93">WhatsApp</text>
                <text x="26" y="161">Social</text>
                <text x="26" y="229">Leads</text>
              </g>

              {/* High-Contrast Flowing Input Snippets */}
              <g mask="url(#inputTextMask)">
                <text
                  className="text-[13px] font-medium"
                  fill="#475569"
                  dy="-8"
                  letterSpacing="0.01em"
                >
                  <textPath href="#track-email">
                    RE: bounce warning?? • SPF misaligned • CSV_leads_v4 • RE: bounce warning?? •
                    <animate attributeName="startOffset" from="-60%" to="95%" dur="17s" repeatCount="indefinite" />
                  </textPath>
                </text>

                <text
                  className="text-[13px] font-medium"
                  fill="#475569"
                  dy="-8"
                  letterSpacing="0.01em"
                >
                  <textPath href="#track-whatsapp">
                    Template rejected again • Opt-out check • Broadcast stalled • Template rejected •
                    <animate attributeName="startOffset" from="-45%" to="95%" dur="19s" repeatCount="indefinite" />
                  </textPath>
                </text>

                <text
                  className="text-[13px] font-medium"
                  fill="#475569"
                  dy="-8"
                  letterSpacing="0.01em"
                >
                  <textPath href="#track-social">
                    Who approved the IG Reel caption? • Token expired • Wrong aspect ratio •
                    <animate attributeName="startOffset" from="-55%" to="95%" dur="15s" repeatCount="indefinite" />
                  </textPath>
                </text>

                <text
                  className="text-[13px] font-medium"
                  fill="#475569"
                  dy="-8"
                  letterSpacing="0.01em"
                >
                  <textPath href="#track-leads">
                    Unverified MX records • Duplicate CSV contacts • Manual website copy-paste •
                    <animate attributeName="startOffset" from="-35%" to="95%" dur="21s" repeatCount="indefinite" />
                  </textPath>
                </text>
              </g>

              {/* High-Contrast Continuous Unified Output Stream */}
              <g mask="url(#outputTextMask)">
                <text
                  className="text-[13.5px] font-bold"
                  fill="#061124"
                  dy="-9"
                  letterSpacing="0.01em"
                >
                  <textPath href="#track-unified">
                    ✓ Reoon Safe (0.2% bounce) → ✓ WABA Sent → ✓ FB &amp; IG Published → ✓ MX Enriched →
                    <animate attributeName="startOffset" from="-15%" to="105%" dur="16s" repeatCount="indefinite" />
                  </textPath>
                </text>
                <text
                  className="text-[13.5px] font-bold"
                  fill="#061124"
                  dy="-9"
                  letterSpacing="0.01em"
                >
                  <textPath href="#track-unified">
                    ✓ Reoon Safe (0.2% bounce) → ✓ WABA Sent → ✓ FB &amp; IG Published → ✓ MX Enriched →
                    <animate
                      attributeName="startOffset"
                      from="-135%"
                      to="-15%"
                      dur="16s"
                      repeatCount="indefinite"
                    />
                  </textPath>
                </text>
              </g>
            </svg>

            {/* White-Backed Central Logo Hub positioned cleanly at exact SVG convergence (50% x, 56.3% y) */}
            <div
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
              style={{ left: "50%", top: "56.3%" }}
            >
              <div className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-full bg-gradient-to-br from-[#B91C54] via-[#EF4444] to-[#F97316] p-[2.5px] shadow-[0_12px_36px_rgba(185,28,84,0.28)]">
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
