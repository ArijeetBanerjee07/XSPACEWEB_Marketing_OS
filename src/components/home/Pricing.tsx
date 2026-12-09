"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Zap,
  Sliders,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { pricingPlans } from "@/data/site-content";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/ScrollReveal";

const volumeTiers = [
  { label: "Up to 5k", planId: "starter", contacts: "2,500 contacts", verifications: "5k verifications" },
  { label: "Up to 25k", planId: "growth", contacts: "15,000 contacts", verifications: "25k verifications" },
  { label: "Up to 75k", planId: "pro", contacts: "50,000 contacts", verifications: "75k verifications" },
  { label: "100k+", planId: "enterprise", contacts: "Custom contacts", verifications: "Custom volume" },
];

const featureComparisonMatrix = [
  {
    category: "Data & Verification",
    features: [
      { name: "Monthly Email Verifications", starter: "5,000", growth: "25,000", pro: "75,000", enterprise: "Custom Unlimited" },
      { name: "Deliverability & MX Syntax Check", starter: true, growth: true, pro: true, enterprise: true },
      { name: "Disposable & Spam Trap Filter", starter: true, growth: true, pro: true, enterprise: true },
      { name: "Domain MX & Website Enrichment", starter: false, growth: true, pro: true, enterprise: true },
    ],
  },
  {
    category: "Channels & Publishing",
    features: [
      { name: "Active Contacts Database", starter: "2,500", growth: "15,000", pro: "50,000", enterprise: "Custom Scale" },
      { name: "Email Campaigns & Verified Domains", starter: "Basic", growth: "Full Campaigns", pro: "Multi-Domain", enterprise: "Enterprise Custom" },
      { name: "Official Meta WhatsApp Cloud API", starter: false, growth: true, pro: true, enterprise: true },
      { name: "Facebook & Instagram OAuth Publishing", starter: false, growth: true, pro: true, enterprise: true },
    ],
  },
  {
    category: "Analytics & Compliance",
    features: [
      { name: "Cross-Channel Funnel Analytics", starter: true, growth: true, pro: true, enterprise: true },
      { name: "5-Type Workspace CSV Audit Reports", starter: false, growth: true, pro: true, enterprise: true },
      { name: "Workspace Token Encryption (AES-256)", starter: true, growth: true, pro: true, enterprise: true },
    ],
  },
  {
    category: "Support & Security",
    features: [
      { name: "Support Response SLA", starter: "48h Standard", growth: "24h Standard", pro: "4h Priority", enterprise: "Dedicated Onboarding" },
      { name: "Workspace Isolation & Audit Logs", starter: true, growth: true, pro: true, enterprise: true },
    ],
  },
];

export function Pricing({
  defaultShowComparison = false,
  isPageTop = false,
}: {
  defaultShowComparison?: boolean;
  isPageTop?: boolean;
}) {
  const [isYearly, setIsYearly] = useState(false);
  const [activeVolumeIndex, setActiveVolumeIndex] = useState(1);
  const [showComparison, setShowComparison] = useState(defaultShowComparison);

  const recommendedPlanId = volumeTiers[activeVolumeIndex].planId;

  return (
    <section
      id="pricing"
      className={`relative ${
        isPageTop ? "pt-28 sm:pt-36 pb-20 md:pb-28" : "py-24 md:py-32 border-t border-slate-200/80"
      } bg-[#F8FAFC] text-[#061124] overflow-hidden`}
    >
      {/* Subtle warm radial background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[360px] bg-radial-glow pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
            TRANSPARENT &amp; PREDICTABLE PRICING
          </GradientBadge>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight mb-4 leading-tight">
            Flexible Plans for{" "}
            <span className="text-gradient-brand">Every Stage of Growth.</span>
          </h2>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Bring your own Meta WhatsApp WABA, Facebook &amp; Instagram Pages, and Resend domains — pay only for the workspace capacity you use.
          </p>
        </ScrollReveal>

        {/* Interactive Controls Bar: Billing Toggle + Volume Estimator */}
        <ScrollReveal delay={0.1} className="mb-12">
          <div className="max-w-4xl mx-auto p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Billing Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Billing:</span>
              <div className="relative flex items-center p-1 rounded-full bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsYearly(false)}
                  className={`relative z-10 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    !isYearly ? "text-white" : "text-slate-600 hover:text-[#061124]"
                  }`}
                >
                  {!isYearly && (
                    <motion.div
                      layoutId="billingTabHighlight"
                      className="absolute inset-0 rounded-full bg-[#061124] shadow-sm"
                      transition={{ type: "spring", stiffness: 450, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">Pay Monthly</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsYearly(true)}
                  className={`relative z-10 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                    isYearly ? "text-white" : "text-slate-600 hover:text-[#061124]"
                  }`}
                >
                  {isYearly && (
                    <motion.div
                      layoutId="billingTabHighlight"
                      className="absolute inset-0 rounded-full bg-[#061124] shadow-sm"
                      transition={{ type: "spring", stiffness: 450, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">Pay Yearly</span>
                  <span className="relative z-10 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold uppercase tracking-wide">
                    Save 20%
                  </span>
                </button>
              </div>
            </div>

            {/* Interactive Volume Estimator */}
            <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Sliders className="w-3.5 h-3.5 text-[#DB2777]" />
                <span className="font-semibold">Quick Sizing:</span>
              </div>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200">
                {volumeTiers.map((tier, idx) => (
                  <button
                    key={tier.label}
                    type="button"
                    onClick={() => setActiveVolumeIndex(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      activeVolumeIndex === idx
                        ? "bg-white text-[#061124] shadow-xs border border-slate-200"
                        : "text-slate-600 hover:text-[#061124]"
                    }`}
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* 4 Light Editorial Pricing Cards */}
        <StaggerContainer
          staggerDelay={0.06}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch mb-12"
        >
          {pricingPlans.map((plan) => {
            const isTargetTier = plan.id === recommendedPlanId;
            const price = isYearly ? plan.yearlyPrice : plan.monthlyPrice;
            const savings = (plan.monthlyPrice - plan.yearlyPrice) * 12;

            return (
              <StaggerItem key={plan.id} className="h-full">
                <SpotlightCard
                  spotlightColor={
                    plan.highlight
                      ? "rgba(236, 72, 153, 0.10)"
                      : "rgba(6, 17, 36, 0.05)"
                  }
                  borderGlow={
                    plan.highlight
                      ? "rgba(249, 115, 22, 0.45)"
                      : "rgba(236, 72, 153, 0.25)"
                  }
                  className={`h-full rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative bg-white ${
                    plan.highlight
                      ? "border-2 border-[#EC4899] shadow-xl shadow-pink-500/10 lg:-translate-y-1.5 z-20"
                      : isTargetTier
                      ? "border-2 border-[#061124] shadow-md"
                      : "border border-slate-200/90 hover:border-slate-300 shadow-xs"
                  }`}
                >
                  <div>
                    {/* Top Badges */}
                    <div className="flex items-center justify-between mb-4">
                      {plan.badge ? (
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 border ${
                            plan.highlight
                              ? "bg-pink-50 text-[#DB2777] border-pink-200"
                              : "bg-slate-100 text-[#061124] border-slate-200"
                          }`}
                        >
                          <Zap className="w-3 h-3 text-[#F97316]" />
                          {plan.badge}
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {plan.id}
                        </span>
                      )}

                      {isTargetTier && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                          Selected Size
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-bold text-[#061124] mb-1">{plan.name}</h3>
                    <p className="text-xs font-semibold text-[#DB2777] mb-3 min-h-[32px]">
                      {plan.tagline}
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed mb-6 min-h-[44px]">
                      {plan.description}
                    </p>

                    {/* Price Block */}
                    <div className="pb-6 mb-6 border-b border-slate-200/80">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl sm:text-5xl font-black tracking-tight text-[#061124]">
                          ${price.toFixed(0)}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          {isYearly ? "/mo (billed yearly)" : "/month"}
                        </span>
                      </div>
                      {isYearly && savings > 0 && (
                        <div className="mt-1.5 text-[11px] font-semibold text-emerald-700">
                          Save ${savings.toFixed(0)} billed annually
                        </div>
                      )}
                    </div>

                    {/* CTA Button */}
                    <Link
                      href="/signup"
                      className={`w-full py-3.5 rounded-xl font-bold text-xs sm:text-sm transition-all mb-6 flex items-center justify-center gap-2 group shadow-xs ${
                        plan.highlight
                          ? "bg-gradient-to-r from-[#DB2777] to-[#F97316] hover:opacity-95 text-white"
                          : "bg-[#061124] hover:bg-[#0D1E3B] text-white"
                      }`}
                    >
                      <span>{plan.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>

                    {/* Feature Highlights */}
                    <div className="space-y-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Included Features
                      </span>
                      {plan.features.map((feature, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-xs">
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              plan.highlight
                                ? "bg-pink-50 text-[#DB2777]"
                                : "bg-emerald-50 text-emerald-600"
                            }`}
                          >
                            <Check className="w-2.5 h-2.5 stroke-[3]" />
                          </div>
                          <span className="text-slate-700 font-medium leading-tight">
                            {feature}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Interactive Feature Comparison Matrix */}
        <ScrollReveal delay={0.15} className="mb-10">
          <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm">
            <button
              type="button"
              onClick={() => setShowComparison(!showComparison)}
              className="w-full px-6 sm:px-8 py-5 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-pink-50 text-[#DB2777] flex items-center justify-center border border-pink-200">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#061124]">
                    Detailed Feature Comparison Matrix
                  </h3>
                  <p className="text-xs text-slate-500">
                    Compare channel access, verification credits, and workspace security across all 4 tiers
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold text-[#061124] bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200">
                <span>{showComparison ? "Hide Table" : "View Full Breakdown"}</span>
                {showComparison ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </div>
            </button>

            <AnimatePresence>
              {showComparison && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden border-t border-slate-200"
                >
                  <div className="p-4 sm:p-8 overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="pb-4 font-bold text-[#061124] w-1/3">Feature Capability</th>
                          <th className="pb-4 font-bold text-center">Starter</th>
                          <th className="pb-4 font-bold text-center text-[#DB2777]">Growth</th>
                          <th className="pb-4 font-bold text-center">Pro</th>
                          <th className="pb-4 font-bold text-center">Enterprise</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {featureComparisonMatrix.map((section) => (
                          <React.Fragment key={section.category}>
                            <tr className="bg-slate-50">
                              <td
                                colSpan={5}
                                className="py-2.5 px-2 font-bold text-[11px] uppercase tracking-wider text-slate-500"
                              >
                                {section.category}
                              </td>
                            </tr>
                            {section.features.map((item) => (
                              <tr key={item.name} className="hover:bg-slate-50/70 transition-colors">
                                <td className="py-3 px-2 text-slate-700 font-medium">{item.name}</td>
                                <td className="py-3 text-center text-slate-600">
                                  {typeof item.starter === "boolean" ? (
                                    item.starter ? (
                                      <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                                    ) : (
                                      <span className="text-slate-300">—</span>
                                    )
                                  ) : (
                                    item.starter
                                  )}
                                </td>
                                <td className="py-3 text-center text-[#061124] font-semibold bg-pink-50/40">
                                  {typeof item.growth === "boolean" ? (
                                    item.growth ? (
                                      <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                                    ) : (
                                      <span className="text-slate-300">—</span>
                                    )
                                  ) : (
                                    item.growth
                                  )}
                                </td>
                                <td className="py-3 text-center text-slate-700">
                                  {typeof item.pro === "boolean" ? (
                                    item.pro ? (
                                      <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                                    ) : (
                                      <span className="text-slate-300">—</span>
                                    )
                                  ) : (
                                    item.pro
                                  )}
                                </td>
                                <td className="py-3 text-center text-slate-700 font-medium">
                                  {typeof item.enterprise === "boolean" ? (
                                    item.enterprise ? (
                                      <Check className="w-4 h-4 text-emerald-600 mx-auto" />
                                    ) : (
                                      <span className="text-slate-300">—</span>
                                    )
                                  ) : (
                                    item.enterprise
                                  )}
                                </td>
                              </tr>
                            ))}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollReveal>

        {/* Clean Guarantees Strip */}
        <ScrollReveal delay={0.2} className="mt-6 pt-8 border-t border-slate-200/80">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-6">
            <div className="flex items-center justify-center gap-2 text-xs text-slate-600 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Workspace-Isolated Data</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-600 font-medium">
              <Check className="w-4 h-4 text-[#DB2777]" />
              <span>Bring Your Own Meta WABA</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-600 font-medium">
              <Zap className="w-4 h-4 text-[#F97316]" />
              <span>Instant Workspace Setup</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-600 font-medium">
              <ShieldCheck className="w-4 h-4 text-[#061124]" />
              <span>AES-256 Encrypted Tokens</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 max-w-3xl mx-auto text-center leading-relaxed">
            Plan availability, verification credits, and Meta Cloud API messaging fees depend on your selected workspace plan and applicable Meta/provider billing.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
