"use client";

import React from "react";
import { motion } from "motion/react";
import { Timer, SlidersHorizontal, GitBranch, Terminal, MessageSquare, CheckCircle2, Send } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const ADAPTIVE_POINTS = [
  {
    icon: Timer,
    title: "Plug-and-play no-code channel flows",
    description:
      "Launch WhatsApp broadcasts, Meta social schedules, and email verification rules with zero custom engineering.",
    color: "text-[#B91C54]",
  },
  {
    icon: SlidersHorizontal,
    title: "Ready-to-use template libraries",
    description:
      "Start quickly with validated Meta WABA templates, visual HTML email blocks, and reusable audience segments.",
    color: "text-[#9333EA]",
  },
  {
    icon: GitBranch,
    title: "Deterministic branching & hygiene checks",
    description:
      "Route valid Reoon mailboxes, opted-in WhatsApp numbers, and suppression lists cleanly on every campaign run.",
    color: "text-emerald-600",
  },
  {
    icon: Terminal,
    title: "Webhook-driven delivery & consent logging",
    description:
      "Automatically log STOP opt-outs, hard bounces, and Graph API receipts without manual spreadsheet updates.",
    color: "text-[#F97316]",
  },
];

export function CheerioWorkflowSection() {
  return (
    <section
      id="workflows"
      className="relative py-24 md:py-32 bg-[#FAF9FC] border-t border-slate-200/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Title + 2x2 Clean Grid matching Cheerio AI */}
          <ScrollReveal direction="left" className="lg:col-span-6 text-left">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 mb-5 shadow-2xs">
              Automation
            </span>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-[1.08] mb-10">
              Workflows that adapt to <br className="hidden sm:inline" />
              how your business runs
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8 border-t border-slate-200/80 pt-8">
              {ADAPTIVE_POINTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="space-y-2.5">
                    <Icon className={`w-5 h-5 ${item.color}`} />
                    <h3 className="text-sm font-bold text-[#061124]">{item.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </ScrollReveal>

          {/* Right Column: Subtle Rose/Coral Glow + Animated Branching Workflow Diagram */}
          <ScrollReveal direction="right" className="lg:col-span-6 relative">
            <div className="relative rounded-3xl p-6 sm:p-10 bg-white/75 backdrop-blur-sm border border-slate-200/80 shadow-[0_24px_60px_-20px_rgba(6,17,36,0.10)] overflow-hidden">
              {/* Soft GotYourSocials Radial Aura */}
              <div
                className="pointer-events-none absolute -bottom-16 -right-16 w-80 h-80 rounded-full blur-3xl opacity-70"
                style={{
                  background:
                    "radial-gradient(circle, rgba(185,28,84,0.18) 0%, rgba(249,115,22,0.14) 55%, transparent 100%)",
                }}
              />

              <div className="relative z-10 flex flex-col items-center space-y-3">
                {/* Node 1 */}
                <div className="w-full max-w-xs rounded-2xl bg-white border border-slate-200 px-4 py-3 shadow-sm flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0 text-sky-600">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-[#061124]">New lead response</p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <img src="/logos/whatsapp.svg" alt="" className="w-3.5 h-3.5" />
                      <img src="/logos/instagram.svg" alt="" className="w-3.5 h-3.5" />
                      <img src="/logos/resend.svg" alt="" className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>

                {/* Animated Vertical Connector */}
                <svg width="24" height="30" viewBox="0 0 24 30" className="overflow-visible" aria-hidden>
                  <path d="M12 0 V30" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
                  <motion.path
                    d="M12 0 V30"
                    stroke="#B91C54"
                    strokeWidth="2.2"
                    strokeDasharray="8 22"
                    initial={{ strokeDashoffset: 30 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
                  />
                </svg>

                {/* Node 2: Qualification Rule */}
                <div className="w-full max-w-xs rounded-2xl bg-white border border-slate-200 px-4 py-3 shadow-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <GitBranch className="w-4 h-4 text-[#B91C54]" />
                    <div className="text-left">
                      <p className="text-xs font-bold text-[#061124]">Checks if verified?</p>
                      <p className="text-[10px] text-slate-500">Reoon + Opt-in status</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold">
                    Yes
                  </span>
                </div>

                {/* Animated Split SVG Lines */}
                <svg viewBox="0 0 320 42" className="w-full max-w-sm h-10 overflow-visible" fill="none" aria-hidden>
                  <path d="M160 0 V18 Q160 24 152 24 H84 Q76 24 76 30 V42" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
                  <motion.path
                    d="M160 0 V18 Q160 24 152 24 H84 Q76 24 76 30 V42"
                    stroke="#B91C54"
                    strokeWidth="2.2"
                    pathLength={100}
                    strokeDasharray="24 76"
                    initial={{ strokeDashoffset: 100 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
                  />
                  <path d="M160 0 V18 Q160 24 168 24 H236 Q244 24 244 30 V42" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
                  <motion.path
                    d="M160 0 V18 Q160 24 168 24 H236 Q244 24 244 30 V42"
                    stroke="#F97316"
                    strokeWidth="2.2"
                    pathLength={100}
                    strokeDasharray="24 76"
                    initial={{ strokeDashoffset: 100 }}
                    animate={{ strokeDashoffset: 0 }}
                    transition={{ duration: 2.1, delay: 0.35, repeat: Infinity, ease: "linear" }}
                  />
                </svg>

                {/* Branch Action Nodes */}
                <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                  <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm flex items-center gap-2.5 text-left">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700">
                      <Send className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#061124]">Send WA / Email</p>
                      <p className="text-[10px] text-slate-500">Approved template</p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm flex items-center gap-2.5 text-left">
                    <div className="w-8 h-8 rounded-xl bg-[#FDF2F6] border border-pink-200 flex items-center justify-center shrink-0 text-[#B91C54]">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#061124]">Update CRM</p>
                      <p className="text-[10px] text-slate-500">Sync list &amp; stats</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
