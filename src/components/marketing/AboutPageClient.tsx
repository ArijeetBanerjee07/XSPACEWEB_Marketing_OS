"use client";

import React from "react";
import Link from "next/link";
import {
  Sparkles,
  Target,
  Compass,
  Link2,
  Cpu,
  Layers,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  XCircle,
  CheckCircle2,
  Building2,
} from "lucide-react";
import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { Statistics } from "@/components/home/Statistics";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/ScrollReveal";
import { aboutPrinciples } from "@/data/pages-content";
import { industrySolutions } from "@/data/site-content";

function getPrincipleIcon(num: string) {
  switch (num) {
    case "01":
      return <Link2 className="w-5 h-5" />;
    case "02":
      return <Cpu className="w-5 h-5" />;
    case "03":
      return <Layers className="w-5 h-5" />;
    case "04":
      return <ShieldCheck className="w-5 h-5" />;
    case "05":
      return <TrendingUp className="w-5 h-5" />;
    default:
      return <Sparkles className="w-5 h-5" />;
  }
}

export function AboutPageClient() {
  return (
    <MarketingPageShell>
      {/* 1. Our Story: Why GotYourSocials? */}
      <section className="pt-28 sm:pt-36 pb-20 md:pb-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Editorial Narrative */}
            <ScrollReveal direction="left" className="lg:col-span-6 space-y-6">
              <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />}>
                OUR STORY
              </GradientBadge>

              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-[1.12]">
                Why <span className="text-gradient-brand">GotYourSocials?</span>
              </h2>

              <div className="space-y-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                <p>
                  Modern marketing teams face a growing challenge. Customer information lives in one system. Email campaigns run in another. Social media requires separate scheduling tools. WhatsApp conversations exist elsewhere, automation is brittle to configure, and reporting fragments across disconnected tabs.
                </p>
                <p>
                  We saw an opportunity to bring these disconnected experiences together. GotYourSocials was built around a clear promise — <strong className="text-[#061124]">Marketing Without Multitasking</strong> — uniting lead intelligence, email hygiene, official Meta WhatsApp Cloud API, social publishing, and analytics into one cohesive ecosystem.
                </p>
              </div>

              {/* Fragmented vs Unified Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-rose-700 mb-2">
                    <XCircle className="w-4 h-4" />
                    <span>Before: Tool Sprawl</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Separate CSV cleaners, ESPs, social schedulers, WhatsApp tabs, and manual spreadsheet exports.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>With GotYourSocials</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    One isolated workspace connecting contacts, verification, WhatsApp, Meta social, and live CSV reporting.
                  </p>
                </div>
              </div>
            </ScrollReveal>

            {/* Right Visual Frame */}
            <ScrollReveal direction="right" className="lg:col-span-6">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-2xl shadow-slate-200/70 bg-[#061124]">
                <img
                  src="/images/team-collaboration.jpg"
                  alt="GotYourSocials team collaboration"
                  className="w-full h-[360px] sm:h-[440px] object-cover opacity-90"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(6,17,36,0.08) 0%, rgba(6,17,36,0.78) 100%)",
                  }}
                />
                <div className="absolute bottom-5 left-5 right-5 p-5 rounded-2xl bg-[#061124]/85 backdrop-blur-md border border-white/15 text-white flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FB923C] block mb-0.5">
                      Unified Architecture
                    </span>
                    <p className="text-sm font-bold">
                      One workspace from first lead discovery to conversion.
                    </p>
                  </div>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-white text-[#061124] hover:bg-slate-100 transition-colors"
                  >
                    <span>Start Free</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#DB2777]" />
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 3. Credibility Counters */}
      <Statistics />

      {/* 4. Our Mission & Our Vision */}
      <section className="py-20 md:py-28 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
            {/* Mission Card (Crisp Light) */}
            <ScrollReveal direction="left" className="h-full">
              <SpotlightCard
                spotlightColor="rgba(236, 72, 153, 0.08)"
                borderGlow="rgba(249, 115, 22, 0.25)"
                className="h-full p-8 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#DB2777]">
                      OUR MISSION
                    </span>
                    <div className="w-11 h-11 rounded-2xl bg-pink-50 border border-pink-200 text-[#DB2777] flex items-center justify-center">
                      <Target className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#061124] tracking-tight mb-4">
                    Make Intelligent Marketing Accessible.
                  </h3>

                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-4">
                    Our mission is to help businesses simplify marketing complexity through connected technology, practical automation, and AI-powered assistance.
                  </p>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    We aim to give teams more control over their campaigns, clearer visibility into results, and more time to focus on building meaningful customer relationships.
                  </p>
                </div>
              </SpotlightCard>
            </ScrollReveal>

            {/* Vision Card (Deep Navy Stage) */}
            <ScrollReveal direction="right" className="h-full">
              <SpotlightCard
                spotlightColor="rgba(236, 72, 153, 0.16)"
                borderGlow="rgba(249, 115, 22, 0.45)"
                className="h-full p-8 sm:p-10 rounded-3xl bg-[#061124] text-white border border-slate-800 shadow-2xl"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#FB923C]">
                      OUR VISION
                    </span>
                    <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 text-[#FB923C] flex items-center justify-center">
                      <Compass className="w-5 h-5" />
                    </div>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-4">
                    A Future Where Marketing Works Together.
                  </h3>

                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-4">
                    We envision a marketing ecosystem where businesses can discover opportunities, understand audiences, manage conversations, and coordinate campaigns through one intelligent platform.
                  </p>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                    A future where technology removes repetitive work instead of creating more of it — keeping every brand authentic, compliant, and fast.
                  </p>
                </div>
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 5. Our 5 Guiding Principles */}
      <section className="py-20 md:py-28 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="text-center max-w-3xl mx-auto mb-14">
            <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
              OUR PRINCIPLES
            </GradientBadge>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight mb-4">
              What Guides <span className="text-gradient-brand">Every Decision.</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Five core engineering and product commitments behind every GotYourSocials module.
            </p>
          </ScrollReveal>

          <StaggerContainer
            staggerDelay={0.06}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {aboutPrinciples.map((principle, idx) => (
              <StaggerItem
                key={principle.number}
                className={idx === 0 ? "md:col-span-2 lg:col-span-2" : ""}
              >
                <SpotlightCard
                  spotlightColor="rgba(236, 72, 153, 0.08)"
                  borderGlow="rgba(249, 115, 22, 0.28)"
                  className="h-full p-7 rounded-3xl bg-[#F8FAFC] border border-slate-200/90 hover:bg-white hover:border-slate-300 transition-all shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${principle.accent} text-white flex items-center justify-center shadow-sm`}
                      >
                        {getPrincipleIcon(principle.number)}
                      </div>
                      <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-600">
                        Principle {principle.number}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#061124] mb-2.5">
                      {principle.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {principle.description}
                    </p>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 6. Who We Build For */}
      <section className="py-20 md:py-28 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <GradientBadge variant="light" icon={<Building2 className="w-3.5 h-3.5" />} className="mb-3">
                BUILT FOR MODERN TEAMS
              </GradientBadge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#061124] tracking-tight">
                Powering Ambitious Businesses Across Every Stage.
              </h2>
            </div>
            <Link
              href="/features"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#DB2777] hover:underline shrink-0"
            >
              <span>Explore All Capabilities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {industrySolutions.map((industry) => (
              <div
                key={industry.title}
                className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-slate-300 transition-colors"
              >
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-pink-50 text-[#DB2777] border border-pink-200 mb-3">
                  {industry.badge}
                </span>
                <h3 className="text-lg font-bold text-[#061124] mb-2">{industry.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {industry.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingPageShell>
  );
}
