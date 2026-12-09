"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight, Sparkles, ShieldCheck, Star } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { pricingPlans } from "@/data/site-content";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function Pricing({
  isPageTop = false,
}: {
  defaultShowComparison?: boolean;
  isPageTop?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string>("growth");
  const [isYearly, setIsYearly] = useState<boolean>(false);

  const activePlan =
    pricingPlans.find((plan) => plan.id === selectedId) || pricingPlans[1];
  const price = isYearly ? activePlan.yearlyPrice : activePlan.monthlyPrice;
  const annualSavings = (activePlan.monthlyPrice - activePlan.yearlyPrice) * 12;

  return (
    <section
      id="pricing"
      className={`relative ${
        isPageTop
          ? "pt-28 sm:pt-36 pb-20 md:pb-28"
          : "py-20 md:py-28 border-t border-slate-200/80"
      } bg-[#FAF9FC] text-[#061124] overflow-hidden`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Clean Editorial Header + Compact Billing Switcher */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <GradientBadge
              variant="light"
              icon={<Sparkles className="w-3.5 h-3.5" />}
              className="mb-3"
            >
              FLEXIBLE PRICING
            </GradientBadge>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-tight">
              Simple, transparent plans.{" "}
              <span className="text-gradient-brand">Zero bloat.</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              Bring your own Meta WhatsApp WABA, Facebook &amp; Instagram Pages, and Resend domains — pick the workspace tier that fits today.
            </p>
          </div>

          {/* Minimal Billing Switch */}
          <div className="inline-flex items-center p-1 rounded-full bg-white border border-slate-200/90 shadow-2xs self-start md:self-auto">
            <button
              type="button"
              onClick={() => setIsYearly(false)}
              className={`relative px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                !isYearly ? "text-white" : "text-slate-600 hover:text-[#061124]"
              }`}
            >
              {!isYearly && (
                <motion.span
                  layoutId="groviaBillingPill"
                  className="absolute inset-0 rounded-full bg-[#061124]"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                />
              )}
              <span className="relative z-10">Monthly</span>
            </button>

            <button
              type="button"
              onClick={() => setIsYearly(true)}
              className={`relative px-4 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer ${
                isYearly ? "text-white" : "text-slate-600 hover:text-[#061124]"
              }`}
            >
              {isYearly && (
                <motion.span
                  layoutId="groviaBillingPill"
                  className="absolute inset-0 rounded-full bg-[#061124]"
                  transition={{ type: "spring", stiffness: 450, damping: 32 }}
                />
              )}
              <span className="relative z-10">Yearly</span>
              <span className="relative z-10 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                -20%
              </span>
            </button>
          </div>
        </ScrollReveal>

        {/* Grovia-Inspired Split Selector + Single Airy Plan Canvas */}
        <ScrollReveal delay={0.08}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left Column: Clean Clickable Tier List (5 cols) */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
              <div className="space-y-2.5">
                {pricingPlans.map((plan) => {
                  const isSelected = plan.id === selectedId;
                  const tierPrice = isYearly
                    ? plan.yearlyPrice
                    : plan.monthlyPrice;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedId(plan.id)}
                      className={`relative w-full text-left px-5 py-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                        isSelected
                          ? "bg-white border-[#B91C54]/50 shadow-sm"
                          : "bg-white/60 border-slate-200/80 hover:bg-white hover:border-slate-300"
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="groviaActivePlanBar"
                          className="absolute left-0 top-3.5 bottom-3.5 w-1 rounded-full bg-gradient-to-b from-[#B91C54] to-[#F97316]"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        />
                      )}

                      <div className="pl-1.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-bold text-[#061124]">
                            {plan.name}
                          </span>
                          {plan.highlight && (
                            <span className="px-2 py-0.5 rounded-full bg-[#FDF2F6] text-[#B91C54] border border-pink-200/80 text-[10px] font-bold">
                              Most popular
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {plan.tagline}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-base font-extrabold text-[#061124]">
                          ${tierPrice}
                        </span>
                        <span className="text-[11px] text-slate-400">/mo</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Clean Compact Trust Row */}
              <div className="pt-2 px-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-semibold text-[#061124]">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  4.9 / 5 Rated
                </span>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  No hidden provider markups
                </span>
              </div>
            </div>

            {/* Right Column: Clean Airy Active Plan Detail Panel (7 cols) */}
            <div className="lg:col-span-7">
              <div className="h-full rounded-[28px] bg-white border border-slate-200/90 p-7 sm:p-10 shadow-xs flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activePlan.id}-${isYearly ? "yr" : "mo"}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-7"
                  >
                    {/* Top Title & Price Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#B91C54]">
                          {activePlan.badge || "Workspace Tier"}
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-[#061124] mt-1">
                          {activePlan.name}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-md">
                          {activePlan.description}
                        </p>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <div className="flex sm:justify-end items-baseline gap-1">
                          <span className="text-4xl sm:text-5xl font-black tracking-tight text-[#061124]">
                            ${price.toFixed(0)}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            / month
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-emerald-700 mt-1">
                          {isYearly && annualSavings > 0
                            ? `Billed yearly • Save $${annualSavings}/yr`
                            : "Cancel or switch anytime"}
                        </div>
                      </div>
                    </div>

                    {/* Clean 2-Column Included Highlights */}
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3.5">
                        What&apos;s included in {activePlan.name}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                        {activePlan.features.slice(0, 6).map((feature, i) => (
                          <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm">
                            <span className="w-4 h-4 rounded-full bg-[#FDF2F6] text-[#B91C54] flex items-center justify-center shrink-0 mt-0.5">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                            </span>
                            <span className="text-slate-700 font-medium leading-snug">
                              {feature}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <span className="text-xs text-slate-500">
                        Includes workspace isolation &amp; AES-256 encrypted Meta tokens
                      </span>
                      <Link
                        href="/signup"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#B91C54] via-[#EC4899] to-[#F97316] hover:opacity-95 text-white text-xs sm:text-sm font-bold shadow-md shadow-pink-500/15 transition-all group"
                      >
                        <span>{activePlan.cta}</span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
