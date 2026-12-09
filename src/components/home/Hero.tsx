"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import HoloMosaic, { type HoloMosaicProps } from "@/components/ui/HoloMosaic";

export interface HeroContentProps {
  headlineLine1?: string;
  headlineLine2?: string;
  subtitle?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  mosaicProps?: Partial<HoloMosaicProps>;
}

export const DEFAULT_HERO: Required<Omit<HeroContentProps, "mosaicProps">> = {
  headlineLine1: "Marketing Without",
  headlineLine2: "Multitasking.",
  subtitle:
    "WhatsApp Cloud API, Meta social publishing, email hygiene, and live analytics in one workspace.",
  primaryCtaLabel: "Get Started",
  primaryCtaHref: "/signup",
  secondaryCtaLabel: "Explore Platform",
  secondaryCtaHref: "#overview",
};

export function Hero({
  headlineLine1 = DEFAULT_HERO.headlineLine1,
  headlineLine2 = DEFAULT_HERO.headlineLine2,
  subtitle = DEFAULT_HERO.subtitle,
  primaryCtaLabel = DEFAULT_HERO.primaryCtaLabel,
  primaryCtaHref = DEFAULT_HERO.primaryCtaHref,
  secondaryCtaLabel = DEFAULT_HERO.secondaryCtaLabel,
  secondaryCtaHref = DEFAULT_HERO.secondaryCtaHref,
  mosaicProps,
}: HeroContentProps) {
  return (
    <section className="relative w-full min-h-[100dvh] h-[100dvh] flex flex-col justify-end overflow-hidden bg-[#061124] border-b border-slate-200/80">
      {/* Interactive Full-Bleed HoloMosaic Tiles (GotYourSocials Navy + Warm Magenta/Amber Reflection) */}
      <div className="absolute inset-0 z-0">
        <HoloMosaic
          color="#061124"
          metalColor="#FCE7F3"
          spectrum="warm"
          tileSize={1.05}
          gap={0.075}
          roundness={0.15}
          bevel={0.38}
          scatter={0.3}
          tilt={0.35}
          swirl={1}
          ripple={0.6}
          bands={1.3}
          softness={0.5}
          intensity={1.18}
          saturation={0.48}
          glitter={0.65}
          sheen={0.8}
          grain={0.06}
          speed={0.45}
          intro={true}
          mouseInteraction={true}
          mouseStrength={1}
          mouseRadius={0.25}
          flipOnClick={true}
          dpr={1.25}
          {...mosaicProps}
        />
        {/* Subtle bottom-left contrast scrim so white copy remains crisp without blocking cursor clicks */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(15deg, rgba(6,17,36,0.88) 0%, rgba(6,17,36,0.52) 42%, rgba(6,17,36,0.08) 78%, rgba(6,17,36,0.18) 100%)",
          }}
        />
      </div>

      {/* Bottom-Left Content Focus */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-5 sm:px-8 pt-36 pb-14 sm:pb-20 pointer-events-none">
        <div className="max-w-2xl space-y-5 pointer-events-auto">
          <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-white leading-[1.08]">
            {headlineLine1}
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F9A8D4] via-[#FB923C] to-[#FDE68A]">
              {headlineLine2}
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-200/90 leading-relaxed max-w-xl font-normal">
            {subtitle}
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <Link
              href={primaryCtaHref}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl text-sm font-semibold bg-white text-[#061124] hover:bg-slate-100 shadow-lg shadow-black/25 transition-colors"
            >
              <span>{primaryCtaLabel}</span>
              <ChevronRight className="w-4 h-4 text-[#DB2777]" />
            </Link>

            <a
              href={secondaryCtaHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-white/10 hover:bg-white/18 text-white border border-white/25 backdrop-blur-md transition-colors"
            >
              <span>{secondaryCtaLabel}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
