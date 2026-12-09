"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface ChannelLayer {
  id: string;
  label: string;
  logo: string;
  title: string;
  description: string;
  bullets: string[];
  badge: string;
  ctaHref: string;
  ctaLabel: string;
}

const CHANNEL_LAYERS: ChannelLayer[] = [
  {
    id: "whatsapp",
    label: "WhatsApp Cloud API",
    logo: "/logos/whatsapp.svg",
    title: "Engage opted-in customers on WhatsApp at scale.",
    description:
      "Connect your Meta WABA directly, sync and validate approved templates, enforce STOP opt-out safeguards, and track delivered and read receipts live.",
    bullets: [
      "Official Meta Cloud API v21.0 connection",
      "Template variable syntax & opt-in checks",
      "Real-time delivered & read status tracking",
    ],
    badge: "Meta Verified",
    ctaHref: "/dashboard/whatsapp",
    ctaLabel: "Open WhatsApp Studio",
  },
  {
    id: "email",
    label: "Email & Reoon Hygiene",
    logo: "/logos/resend.svg",
    title: "Email campaigns protected by pre-send verification.",
    description:
      "Run syntax, MX, and SMTP checks through Reoon before every Resend broadcast. Automatically suppress bounced, disposable, and unsubscribed recipients.",
    bullets: [
      "99.4% Reoon accuracy & risk scoring",
      "SPF, DKIM & DMARC domain verification",
      "Visual HTML templates & open/click logs",
    ],
    badge: "0-Bounce Guard",
    ctaHref: "/dashboard/email-marketing/campaigns",
    ctaLabel: "Explore Email Suite",
  },
  {
    id: "social",
    label: "Instagram & Facebook",
    logo: "/logos/instagram.svg",
    title: "Manage Instagram & Facebook publishing from one calendar.",
    description:
      "Compose once with automatic Cloudinary HTTPS image hosting, preview per platform feed, and publish live via encrypted Meta OAuth 2.0 tokens.",
    bullets: [
      "Linked Facebook Pages & Instagram Business",
      "Visual Content Calendar & approval states",
      "Automatic public CDN media hosting",
    ],
    badge: "Meta OAuth 2.0",
    ctaHref: "/dashboard/social/composer",
    ctaLabel: "Open Post Composer",
  },
  {
    id: "leads",
    label: "Lead Finder & Enrichment",
    logo: "/logos/meta.svg",
    title: "Discover businesses & enrich domains in one workspace.",
    description:
      "Search via Google Places or $0 OpenStreetMap, scan public contact pages for emails, normalize E.164 phone numbers, and import safely into Contacts.",
    bullets: [
      "Hybrid Google Places + $0 OpenStreetMap engine",
      "Website contact scanner & MX validation",
      "Duplicate detection & PENDING opt-in tagging",
    ],
    badge: "Hybrid Engine",
    ctaHref: "/dashboard/lead-finder",
    ctaLabel: "Try Lead Finder",
  },
];

export function CoreFeatures() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = CHANNEL_LAYERS[activeIdx];

  return (
    <section
      id="features"
      className="relative py-24 md:py-32 bg-[#FFFFFF] border-t border-slate-200/80 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-8">
        {/* Header */}
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 relative">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 mb-4 shadow-2xs">
            Omnichannel
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight mb-4 leading-tight">
            Powerful Tools.{" "}
            <span className="text-gradient-brand">One Seamless Experience.</span>
          </h2>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
            Run coordinated outreach across WhatsApp, Email, Instagram, Facebook, and Lead Finder from a single system.
          </p>

          {/* Animated Floating Pointer Cursor Cue (21st.dev style, matching Cheerio "Click me!") */}
          <div className="hidden md:flex items-center gap-1.5 absolute -right-4 -bottom-4 text-xs font-medium italic text-[#B91C54] select-none pointer-events-none animate-float-subtle">
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#F97316]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M18 5c-4 1-8 5-10 10m0 0l-1-4m1 4l4-1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Click a tab!</span>
          </div>
        </ScrollReveal>

        {/* Stacked Interactive Channel Folder Tabs (Cheerio Omnichannel Pattern) */}
        <ScrollReveal delay={0.08}>
          <div className="relative">
            {/* Soft Ambient Side Glow */}
            <div
              className="pointer-events-none absolute -left-16 top-10 w-64 h-64 rounded-full blur-3xl opacity-60"
              style={{
                background:
                  "radial-gradient(circle, rgba(249,115,22,0.18) 0%, rgba(185,28,84,0.12) 60%, transparent 100%)",
              }}
            />

            {/* Stacked Folder Headers */}
            <div className="relative z-10 space-y-2 max-w-4xl mx-auto">
              {CHANNEL_LAYERS.map((layer, idx) => {
                const isActive = idx === activeIdx;
                const INSET_CLASSES = ["mx-0", "sm:mx-3", "sm:mx-6", "sm:mx-9"];
                const widthInset = isActive ? "mx-0" : INSET_CLASSES[Math.min(3, CHANNEL_LAYERS.length - 1 - idx)];

                return (
                  <div
                    key={layer.id}
                    className={`rounded-t-2xl border border-slate-200/90 transition-all duration-300 ${
                      isActive
                        ? "bg-white shadow-[0_20px_50px_-15px_rgba(6,17,36,0.12)] rounded-b-3xl"
                        : "bg-slate-50/90 hover:bg-white cursor-pointer rounded-b-xl"
                    } ${widthInset}`}
                  >
                    <button
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className="w-full px-5 sm:px-7 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={layer.logo}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="w-5 h-5 object-contain shrink-0"
                        />
                        <span
                          className={`text-sm sm:text-base font-bold ${
                            isActive ? "text-[#061124]" : "text-slate-600"
                          }`}
                        >
                          {layer.label}
                        </span>
                      </div>

                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                          isActive
                            ? "bg-[#FDF2F6] text-[#B91C54] border-pink-200"
                            : "bg-white text-slate-500 border-slate-200"
                        }`}
                      >
                        {layer.badge}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 sm:px-7 pb-7 pt-2 border-t border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                            <div className="md:col-span-7 space-y-4 text-left">
                              <h3 className="text-xl sm:text-2xl font-extrabold text-[#061124] leading-snug">
                                {current.title}
                              </h3>
                              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                {current.description}
                              </p>
                              <ul className="space-y-2 pt-1">
                                {current.bullets.map((b) => (
                                  <li
                                    key={b}
                                    className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                                  >
                                    <CheckCircle2 className="w-4 h-4 text-[#B91C54] shrink-0" />
                                    <span>{b}</span>
                                  </li>
                                ))}
                              </ul>
                              <div className="pt-2">
                                <Link
                                  href={current.ctaHref}
                                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#061124] hover:bg-[#0D1E3C] text-white text-xs font-semibold transition-all group"
                                >
                                  <span>{current.ctaLabel}</span>
                                  <ArrowRight className="w-3.5 h-3.5 text-[#FB923C] group-hover:translate-x-0.5 transition-transform" />
                                </Link>
                              </div>
                            </div>

                            {/* Interactive Mini Cursor-Animated Channel Preview Card */}
                            <div className="md:col-span-5">
                              <div className="relative rounded-2xl bg-[#FAF9FC] border border-slate-200 p-4 shadow-inner overflow-hidden">
                                <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200/80">
                                  <div className="flex items-center gap-2">
                                    <img
                                      src={current.logo}
                                      alt=""
                                      className="w-4 h-4 object-contain"
                                    />
                                    <span className="text-xs font-bold text-[#061124]">
                                      {current.label}
                                    </span>
                                  </div>
                                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                                    Active
                                  </span>
                                </div>

                                <div className="space-y-2 text-xs">
                                  {current.bullets.map((item, i) => (
                                    <div
                                      key={item}
                                      className="p-2.5 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between shadow-2xs"
                                    >
                                      <span className="font-medium text-slate-700 truncate pr-2">
                                        {item}
                                      </span>
                                      <span className="text-[10px] font-bold text-[#B91C54] shrink-0">
                                        Step {i + 1}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
