"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  Compass,
  ShieldCheck,
  Send,
  CheckCircle2,
  Phone,
  Mail,
  Globe,
  MessageSquare,
  Share2,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface StepItem {
  num: string;
  tag: string;
  title: string;
  summary: string;
  detail: string;
  metricBadge: string;
}

const STEPS: StepItem[] = [
  {
    num: "01",
    tag: "DISCOVER & INTAKE",
    title: "Messy prospects in, structured leads out.",
    summary:
      "Lead Finder pulls businesses via Google Places or $0 OpenStreetMap, normalizes E.164 phone numbers, and scans public contact pages automatically.",
    detail: "Auto-tagged with source=lead-finder & PENDING consent",
    metricBadge: "Captured in < 3 seconds",
  },
  {
    num: "02",
    tag: "VERIFY & ROUTE",
    title: "Hygiene checks and opt-in rules decide automatically.",
    summary:
      "Every email is validated via Reoon (syntax, MX, SMTP, disposable & role checks) and checked against workspace suppression lists before launch.",
    detail: "Zero-bounce firewall prevents domain reputation damage",
    metricBadge: "99.4% verification accuracy",
  },
  {
    num: "03",
    tag: "LAUNCH & TRACK",
    title: "Synchronized delivery across WhatsApp, Meta Social & Email.",
    summary:
      "Approved WABA templates, scheduled Facebook & Instagram posts via Cloudinary CDN, and Resend email broadcasts report back in one CSV-ready dashboard.",
    detail: "Live delivered, read, open, click & engagement webhooks",
    metricBadge: "Unified cross-channel ROI",
  },
];

function StepWatcher({
  index,
  step,
  isActive,
  onActivate,
}: {
  index: number;
  step: StepItem;
  isActive: boolean;
  onActivate: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-35% 0px -45% 0px" });

  useEffect(() => {
    if (inView) {
      onActivate(index);
    }
  }, [inView, index, onActivate]);

  return (
    <div
      ref={ref}
      onClick={() => onActivate(index)}
      className={`rounded-3xl p-6 sm:p-7 border transition-all duration-300 cursor-pointer ${
        isActive
          ? "bg-white border-[#B91C54]/45 shadow-[0_14px_40px_-14px_rgba(185,28,84,0.18)]"
          : "bg-slate-50/70 border-slate-200/80 opacity-65 hover:opacity-95"
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#B91C54]">
          <span className="px-2 py-0.5 rounded-full bg-[#FDF2F6] border border-pink-200/80">
            {step.num}
          </span>
          <span>{step.tag}</span>
        </span>
        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
          {step.metricBadge}
        </span>
      </div>
      <h3 className="text-lg sm:text-xl font-bold text-[#061124] mb-2">{step.title}</h3>
      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{step.summary}</p>
      <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5 text-[#B91C54] shrink-0" />
        <span>{step.detail}</span>
      </div>
    </div>
  );
}

export function MetrivoWorkflowShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section
      id="automation"
      className="relative py-24 md:py-32 bg-[#FFFFFF] border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <ScrollReveal className="max-w-3xl mb-14 sm:mb-16">
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#B91C54] mb-3">
            How It Works
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-[1.08] mb-4">
            Watch one campaign <br className="hidden sm:inline" />
            <span className="text-gradient-brand">untangle automatically.</span>
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Scroll through the sequence below to see how one lead travels from discovery to verified omnichannel conversion.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Scrolling Step Stack (01 -> 02 -> 03) */}
          <div className="lg:col-span-6 space-y-5">
            {STEPS.map((step, idx) => (
              <StepWatcher
                key={step.num}
                index={idx}
                step={step}
                isActive={activeIndex === idx}
                onActivate={setActiveIndex}
              />
            ))}
          </div>

          {/* Right Sticky Dynamic Adaptive Stage (Adapts image & live card as user scrolls) */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="rounded-3xl bg-[#FAF9FC] border border-slate-200/90 p-6 sm:p-8 shadow-[0_24px_60px_-20px_rgba(6,17,36,0.14)] min-h-[420px] flex flex-col justify-between relative overflow-hidden">
              <div
                className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-60"
                style={{
                  background:
                    "radial-gradient(circle, rgba(185,28,84,0.18) 0%, rgba(249,115,22,0.10) 60%, transparent 100%)",
                }}
              />

              {/* Stage Top Pill Bar */}
              <div className="relative z-10 flex items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#B91C54]" />
                  <span className="text-xs font-bold text-[#061124]">
                    Stage {STEPS[activeIndex].num} — {STEPS[activeIndex].tag}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {STEPS.map((s, i) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setActiveIndex(i)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        activeIndex === i ? "w-6 bg-[#B91C54]" : "w-2 bg-slate-300"
                      }`}
                      aria-label={`View stage ${s.num}`}
                    />
                  ))}
                </div>
              </div>

              {/* Smoothly Adapting Stage Visual */}
              <div className="relative z-10 my-6 flex-1 flex items-center">
                <AnimatePresence mode="wait">
                  {activeIndex === 0 && (
                    <motion.div
                      key="stage-1"
                      initial={{ opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full space-y-3"
                    >
                      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#061124]">
                            <Compass className="w-4 h-4 text-[#B91C54]" />
                            Lead Finder — Google Places / $0 Map
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Discovered
                          </span>
                        </div>
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-[#061124]">
                              Dravanta Hospitality Pvt Ltd
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">Mumbai, IN</span>
                          </div>
                          <div className="flex flex-wrap gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-slate-700">
                              <Phone className="w-3 h-3 text-emerald-600" />
                              +912266653366
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-slate-700">
                              <Globe className="w-3 h-3 text-[#F97316]" />
                              dravanta.in
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white border border-pink-200/80 p-3.5 shadow-2xs flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-semibold text-[#061124]">
                          <Mail className="w-4 h-4 text-[#B91C54]" />
                          Website Contact Scanner extracted <code className="font-mono text-[#B91C54]">desk@dravanta.in</code>
                        </span>
                        <span className="text-[10px] font-bold text-slate-500">PENDING Consent</span>
                      </div>
                    </motion.div>
                  )}

                  {activeIndex === 1 && (
                    <motion.div
                      key="stage-2"
                      initial={{ opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full space-y-3"
                    >
                      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#061124]">
                            <ShieldCheck className="w-4 h-4 text-[#B91C54]" />
                            Reoon + Workspace Compliance Gate
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            99.4% Safe
                          </span>
                        </div>
                        <div className="space-y-2 text-xs">
                          {[
                            { label: "SMTP & MX Mailbox Handshake", result: "PASSED", tone: "text-emerald-700 bg-emerald-50" },
                            { label: "SPF / DKIM / DMARC Alignment", result: "VERIFIED", tone: "text-emerald-700 bg-emerald-50" },
                            { label: "Workspace Opt-In & Suppression Check", result: "ROUTED", tone: "text-[#B91C54] bg-[#FDF2F6]" },
                          ].map((chk) => (
                            <div
                              key={chk.label}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                            >
                              <span className="font-medium text-slate-700">{chk.label}</span>
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${chk.tone}`}>
                                {chk.result}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {activeIndex === 2 && (
                    <motion.div
                      key="stage-3"
                      initial={{ opacity: 0, y: 16, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.98 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full space-y-3"
                    >
                      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#061124]">
                            <Send className="w-4 h-4 text-[#B91C54]" />
                            Omnichannel Execution &amp; Live Webhooks
                          </span>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-pink-50 text-[#B91C54] border border-pink-200">
                            Live Dispatched
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                          <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                            <MessageSquare className="w-4 h-4 text-emerald-600 mb-1.5" />
                            <div className="font-bold text-[#061124]">WhatsApp</div>
                            <div className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                              98.2% Read
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-pink-50/70 border border-pink-200/80">
                            <Share2 className="w-4 h-4 text-[#B91C54] mb-1.5" />
                            <div className="font-bold text-[#061124]">Meta Social</div>
                            <div className="text-[11px] text-[#B91C54] font-semibold mt-0.5">
                              FB + IG Live
                            </div>
                          </div>
                          <div className="p-3 rounded-xl bg-orange-50/70 border border-orange-200/80">
                            <Mail className="w-4 h-4 text-[#F97316] mb-1.5" />
                            <div className="font-bold text-[#061124]">Resend Email</div>
                            <div className="text-[11px] text-[#F97316] font-semibold mt-0.5">
                              42.8% Opened
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Stage Footer */}
              <div className="relative z-10 pt-3 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500">
                <span>Workspace-isolated execution</span>
                <span className="font-semibold text-[#061124]">Zero manual CSV shuffling</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
