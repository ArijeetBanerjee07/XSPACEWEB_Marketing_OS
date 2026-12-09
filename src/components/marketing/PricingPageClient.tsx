"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Layers,
  FileSpreadsheet,
  Sliders,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Sparkles,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { Pricing } from "@/components/home/Pricing";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { pricingPlans } from "@/data/site-content";
import { pricingFaqs } from "@/data/pages-content";

const workspaceGuarantees = [
  {
    icon: Layers,
    title: "Multi-Tenant Workspace Isolation",
    description:
      "Every brand or client workspace keeps isolated contacts, verification batches, campaigns, and analytics.",
  },
  {
    icon: Lock,
    title: "AES-256 Encrypted Credentials",
    description:
      "Meta WhatsApp Cloud API tokens, Facebook & Instagram OAuth tokens, and provider keys are encrypted at rest.",
  },
  {
    icon: ShieldCheck,
    title: "Bring Your Own Meta WABA & DNS",
    description:
      "Connect your own Meta WhatsApp Business Account and verified Resend domains with zero per-message markup.",
  },
  {
    icon: FileSpreadsheet,
    title: "5-Type Workspace CSV Exports",
    description:
      "Download auditable CSV reports across contacts, verification, email campaigns, WhatsApp, and social posts.",
  },
];

export function PricingPageClient() {
  const [contactsCount, setContactsCount] = useState<number>(12000);
  const [verificationsCount, setVerificationsCount] = useState<number>(20000);
  const [needsWhatsappAndSocial, setNeedsWhatsappAndSocial] = useState<boolean>(true);
  const [needsAiSuite, setNeedsAiSuite] = useState<boolean>(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const recommendedPlan = useMemo(() => {
    if (contactsCount > 50000 || verificationsCount > 75000) {
      return pricingPlans[3]; // Enterprise
    }
    if (contactsCount > 15000 || verificationsCount > 25000 || needsAiSuite) {
      return pricingPlans[2]; // Pro
    }
    if (contactsCount > 2500 || verificationsCount > 5000 || needsWhatsappAndSocial) {
      return pricingPlans[1]; // Growth
    }
    return pricingPlans[0]; // Starter
  }, [contactsCount, verificationsCount, needsWhatsappAndSocial, needsAiSuite]);

  const yearlySavings = (recommendedPlan.monthlyPrice - recommendedPlan.yearlyPrice) * 12;

  return (
    <MarketingPageShell>
      {/* 1. Interactive Pricing Cards & Expanded Comparison Matrix */}
      <Pricing defaultShowComparison={true} isPageTop={true} />

      {/* 3. Interactive Plan Sizing & Cost Estimator */}
      <section className="py-20 md:py-28 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="max-w-3xl mb-12">
            <GradientBadge variant="light" icon={<Sliders className="w-3.5 h-3.5" />} className="mb-4">
              INTERACTIVE CAPACITY ESTIMATOR
            </GradientBadge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#061124] tracking-tight mb-3">
              Not Sure Which Tier Fits?{" "}
              <span className="text-gradient-brand">Size Your Workspace.</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Adjust your active database size, monthly email verification volume, and required channels to see the best-fitting plan.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Controls */}
            <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-[#F8FAFC] border border-slate-200/90 space-y-7">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="contacts-slider" className="text-sm font-bold text-[#061124]">
                    Active Contacts Database
                  </label>
                  <span className="text-sm font-extrabold text-[#DB2777]">
                    {contactsCount.toLocaleString()} contacts
                  </span>
                </div>
                <input
                  id="contacts-slider"
                  type="range"
                  min={1000}
                  max={75000}
                  step={1000}
                  value={contactsCount}
                  onChange={(e) => setContactsCount(Number(e.target.value))}
                  className="w-full accent-[#DB2777] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>1,000</span>
                  <span>15,000</span>
                  <span>50,000</span>
                  <span>75,000+</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="verify-slider" className="text-sm font-bold text-[#061124]">
                    Monthly Email Verifications
                  </label>
                  <span className="text-sm font-extrabold text-[#F97316]">
                    {verificationsCount.toLocaleString()} / mo
                  </span>
                </div>
                <input
                  id="verify-slider"
                  type="range"
                  min={2500}
                  max={100000}
                  step={2500}
                  value={verificationsCount}
                  onChange={(e) => setVerificationsCount(Number(e.target.value))}
                  className="w-full accent-[#F97316] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>2,500</span>
                  <span>25,000</span>
                  <span>75,000</span>
                  <span>100,000+</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setNeedsWhatsappAndSocial(!needsWhatsappAndSocial)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    needsWhatsappAndSocial
                      ? "bg-white border-[#EC4899] shadow-sm"
                      : "bg-white/60 border-slate-200 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[#061124]">
                      WhatsApp Cloud + Meta Social
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        needsWhatsappAndSocial
                          ? "bg-[#DB2777] border-[#DB2777] text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {needsWhatsappAndSocial && <CheckCircle2 className="w-3 h-3" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Official WABA templates + FB &amp; IG publishing
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setNeedsAiSuite(!needsAiSuite)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    needsAiSuite
                      ? "bg-white border-[#EC4899] shadow-sm"
                      : "bg-white/60 border-slate-200 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-[#061124]">
                      Full 6 AI Agents + Unified Inbox
                    </span>
                    <span
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        needsAiSuite
                          ? "bg-[#DB2777] border-[#DB2777] text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {needsAiSuite && <CheckCircle2 className="w-3 h-3" />}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Priority SLA, multi-channel routing &amp; AI suite
                  </p>
                </button>
              </div>
            </div>

            {/* Right Recommendation Card */}
            <div className="lg:col-span-5 rounded-3xl bg-[#061124] text-white p-7 sm:p-9 border border-slate-800 shadow-2xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-gradient-to-br from-[#EC4899]/25 to-[#F97316]/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-[#FB923C] mb-4">
                  <Zap className="w-3.5 h-3.5" /> Recommended Match
                </span>

                <h3 className="text-2xl sm:text-3xl font-black text-white mb-1">
                  {recommendedPlan.name} Plan
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mb-6">
                  {recommendedPlan.tagline}
                </p>

                <div className="p-5 rounded-2xl bg-white/5 border border-white/10 mb-6">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-4xl font-black text-white">
                      ${recommendedPlan.yearlyPrice}
                    </span>
                    <span className="text-xs text-slate-400">
                      /mo billed yearly (${recommendedPlan.monthlyPrice}/mo monthly)
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-400">
                    Save ${yearlySavings}/year with annual billing
                  </p>
                </div>

                <div className="space-y-2 mb-8">
                  {recommendedPlan.features.slice(0, 4).map((feat) => (
                    <div key={feat} className="flex items-center gap-2 text-xs text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap gap-3">
                <Link
                  href={recommendedPlan.id === "enterprise" ? "/contact" : "/signup"}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-[#DB2777] to-[#F97316] text-white hover:opacity-95 shadow-lg"
                >
                  <span>{recommendedPlan.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Included in Every Workspace (Dark Navy Infrastructure Stage) */}
      <section className="py-20 md:py-28 bg-[#061124] text-white border-t border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E293B22_1px,transparent_1px),linear-gradient(to_bottom,#1E293B22_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none opacity-40" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="text-center max-w-3xl mx-auto mb-12">
            <GradientBadge
              variant="dark"
              icon={<Sparkles className="w-3.5 h-3.5" />}
              className="mb-4 bg-white/10 border-white/15 text-slate-200"
            >
              INCLUDED IN EVERY WORKSPACE
            </GradientBadge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-3">
              Enterprise Security &amp; Data Hygiene by Default.
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              No surprise add-ons for core data protection, encryption, or compliance safeguards.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {workspaceGuarantees.map((item) => {
              const Icon = item.icon;
              return (
                <SpotlightCard
                  key={item.title}
                  spotlightColor="rgba(236, 72, 153, 0.14)"
                  borderGlow="rgba(249, 115, 22, 0.40)"
                  className="p-6 rounded-2xl bg-[#0B182E]/90 border border-slate-800"
                >
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FB923C] mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Pricing FAQs */}
      <section className="py-20 md:py-28 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="text-center mb-12">
            <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
              BILLING &amp; PLAN QUESTIONS
            </GradientBadge>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#061124] tracking-tight mb-3">
              Frequently Asked Pricing Questions
            </h2>
            <p className="text-sm text-slate-600">
              Clear answers on allowances, Bring Your Own WABA, and agency workspaces.
            </p>
          </ScrollReveal>

          <div className="space-y-4">
            {pricingFaqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border transition-all ${
                    isOpen
                      ? "bg-white border-[#EC4899]/40 shadow-md"
                      : "bg-white/80 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-sm sm:text-base text-[#061124]">
                      {faq.question}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform ${
                        isOpen ? "rotate-180 bg-pink-50 text-[#DB2777]" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 pt-3 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <p className="text-xs text-slate-500 mb-4">
              Plan availability, feature allowances, integrations, AI usage, and third-party messaging charges depend on the selected plan and applicable provider terms.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#DB2777] hover:underline"
            >
              <span>Need custom Enterprise pricing or agency volume? Contact Sales</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </MarketingPageShell>
  );
}
