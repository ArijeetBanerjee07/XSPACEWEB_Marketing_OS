"use client";

import React from "react";
import Link from "next/link";
import { Sparkles, ArrowUpRight } from "lucide-react";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { integrationCategories } from "@/data/site-content";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/ScrollReveal";

export function Integrations() {
  return (
    <section id="integrations" className="relative py-24 md:py-32 bg-white border-t border-slate-200/80 overflow-hidden">
      {/* Subtle orbital background circles */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full border border-slate-100 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] rounded-full border border-slate-100 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] bg-pink-500/[0.04] blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 text-center">
        {/* Eyebrow Badge */}
        <ScrollReveal>
          <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
            OFFICIAL ECOSYSTEM &amp; CONNECTIVITY
          </GradientBadge>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight mb-4 leading-tight">
            Connect the tools <br className="hidden sm:inline" />
            <span className="text-gradient-brand">your team already uses.</span>
          </h2>

          <p className="max-w-2xl mx-auto text-slate-600 text-base sm:text-lg leading-relaxed mb-14">
            GotYourSocials connects directly with Meta WhatsApp Cloud API, Facebook Pages, Instagram Business, Resend, and Cloudinary — using official OAuth 2.0 and encrypted tokens.
          </p>
        </ScrollReveal>

        {/* Official Brand SVG Cards Grid */}
        <StaggerContainer
          staggerDelay={0.05}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto"
        >
          {integrationCategories.map((tool) => {
            const isComingSoon = tool.status === "Coming Soon";
            return (
              <StaggerItem key={tool.name}>
                <SpotlightCard
                  spotlightColor="rgba(236, 72, 153, 0.08)"
                  borderGlow="rgba(249, 115, 22, 0.30)"
                  className={`p-5 rounded-2xl border transition-all duration-300 group flex flex-col items-center text-center shadow-xs ${
                    isComingSoon
                      ? "bg-slate-50/60 border-slate-200/80 opacity-80"
                      : "bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-white hover:shadow-md hover:-translate-y-0.5"
                  }`}
                >
                  <div className="w-full flex justify-end mb-2">
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        isComingSoon
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border-emerald-200"
                      }`}
                    >
                      {tool.status}
                    </span>
                  </div>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3.5 border border-slate-200 shadow-2xs group-hover:scale-105 transition-transform bg-white p-2.5 mx-auto">
                    <img
                      src={tool.logo}
                      alt={tool.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h3 className="font-bold text-sm text-[#061124] mb-1">
                    {tool.name}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {tool.category}
                  </p>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Bottom Link */}
        <ScrollReveal delay={0.15} className="mt-12 text-center">
          <p className="text-xs text-slate-500">
            Ready to connect your workspace channels?{" "}
            <Link href="/dashboard/integrations" className="text-[#DB2777] hover:underline font-semibold inline-flex items-center gap-0.5">
              Open Integrations Hub <ArrowUpRight className="w-3 h-3" />
            </Link>
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
