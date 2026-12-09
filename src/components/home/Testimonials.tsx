"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface StoryCase {
  id: string;
  brandLabel: string;
  quote: string;
  author: string;
  role: string;
  companyLogo?: string;
  avatarText: string;
  avatarImage?: string;
  stats: [
    { value: string; label: string },
    { value: string; label: string },
    { value: string; label: string },
  ];
}

const STORIES: StoryCase[] = [
  {
    id: "gotyoursocials",
    brandLabel: "GotYourSocials",
    quote:
      "We built GotYourSocials so lean marketing teams never have to juggle six disconnected dashboards. Combining official WhatsApp Cloud API, Meta OAuth social publishing, Reoon email hygiene, and Lead Finder inside one isolated workspace cut campaign setup down to minutes.",
    author: "Dhruv Karmakar",
    role: "Founder & CEO, GotYourSocials",
    companyLogo: "/brand/logo-primary.png",
    avatarText: "DK",
    stats: [
      { value: "99.4%", label: "Reoon verification & bounce protection" },
      { value: "3.4x", label: "Faster multi-channel launches" },
      { value: "42%", label: "Lesser drop-offs across outreach" },
    ],
  },
  {
    id: "apex-export",
    brandLabel: "Apex Export",
    quote:
      "Lead Finder combined with Reoon pre-send verification completely changed how our B2B outreach runs. Every prospect we pull via Google Places or website scanning enters Contacts cleanly tagged with pending opt-in compliance.",
    author: "Sarah Lin",
    role: "VP of Growth, Apex Export",
    avatarText: "SL",
    avatarImage: "/images/avatar-1.jpg",
    stats: [
      { value: "0.3%", label: "Hard bounce rate after hygiene" },
      { value: "4.8x", label: "Lead-to-meeting acceleration" },
      { value: "18 hrs", label: "Saved per week on list cleanup" },
    ],
  },
  {
    id: "dravanta",
    brandLabel: "Dravanta Health",
    quote:
      "Having our Meta WhatsApp templates, Instagram feed schedule, and Resend email announcements side by side lets a two-person marketing desk execute like a full agency without losing track of metrics.",
    author: "Rohan Mehta",
    role: "Operations Lead, Dravanta Health",
    avatarText: "RM",
    avatarImage: "/images/avatar-2.jpg",
    stats: [
      { value: "94%", label: "WhatsApp template read rate" },
      { value: "38%", label: "Higher repeat customer replies" },
      { value: "1 Hub", label: "For Social, WhatsApp & Email" },
    ],
  },
];

export function Testimonials() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STORIES[activeIdx];

  return (
    <section
      id="about"
      className="relative py-24 md:py-32 bg-[#FAF9FC] border-t border-slate-200/80 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Section Header matching Cheerio "What Our Users Are Saying About Us" */}
        <ScrollReveal className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-semibold text-slate-700 mb-4 shadow-2xs">
            About Us &amp; Testimonials
          </span>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-[1.08]">
            What Our Users Are Saying{" "}
            <span className="text-gradient-brand">About Us</span>
          </h2>
        </ScrollReveal>

        {/* Bento Layout: Quote Card Left + 3 Metric Stack Cards Right (Cheerio Reference) */}
        <ScrollReveal delay={0.1}>
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
            >
              {/* Left Quote & Portrait Card */}
              <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200/90 p-7 sm:p-9 shadow-[0_12px_36px_-14px_rgba(6,17,36,0.08)] flex flex-col justify-between gap-8 text-left">
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium">
                  &ldquo;{current.quote}&rdquo;
                </p>

                <div className="flex items-end justify-between gap-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-[#061124]">
                        {current.author}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium">{current.role}</p>
                    </div>

                    {current.companyLogo ? (
                      <img
                        src={current.companyLogo}
                        alt={current.brandLabel}
                        className="h-6 w-auto object-contain"
                      />
                    ) : (
                      <span className="inline-block text-sm font-extrabold tracking-tight text-gradient-brand">
                        {current.brandLabel}
                      </span>
                    )}
                  </div>

                  {/* Right Portrait Frame inside Quote Card */}
                  {current.avatarImage ? (
                    <img
                      src={current.avatarImage}
                      alt={current.author}
                      loading="lazy"
                      decoding="async"
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-slate-200 shrink-0 shadow-xs"
                    />
                  ) : (
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-gradient-to-br from-[#061124] via-[#B91C54] to-[#F97316] flex flex-col items-center justify-center text-white shrink-0 shadow-md border border-white/20">
                      <span className="text-2xl font-black tracking-tight">
                        {current.avatarText}
                      </span>
                      <span className="text-[9px] font-semibold uppercase tracking-wider text-white/80 mt-1">
                        Founder &amp; CEO
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: 3 Stacked Impact Cards (Crimson, Blush, Crisp White) */}
              <div className="lg:col-span-5 flex flex-col gap-3.5 text-left">
                <div className="flex-1 rounded-3xl bg-[#B91C54] text-white p-6 flex flex-col justify-center shadow-md">
                  <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {current.stats[0].value}
                  </div>
                  <div className="text-xs text-pink-100 font-medium mt-1">
                    {current.stats[0].label}
                  </div>
                </div>

                <div className="flex-1 rounded-3xl bg-[#FDF2F6] border border-pink-200/70 text-[#061124] p-6 flex flex-col justify-center">
                  <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#B91C54]">
                    {current.stats[1].value}
                  </div>
                  <div className="text-xs text-slate-600 font-medium mt-1">
                    {current.stats[1].label}
                  </div>
                </div>

                <div className="flex-1 rounded-3xl bg-white border border-slate-200/90 text-[#061124] p-6 flex flex-col justify-center">
                  <div className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                    {current.stats[2].value}
                  </div>
                  <div className="text-xs text-slate-500 font-medium mt-1">
                    {current.stats[2].label}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Clickable Brand Switcher Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {STORIES.map((story, idx) => (
              <button
                key={story.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  activeIdx === idx
                    ? "bg-[#061124] text-white border-[#061124] shadow-sm"
                    : "bg-white text-slate-600 border-slate-200 hover:border-[#B91C54]/50 hover:text-[#B91C54]"
                }`}
              >
                {story.brandLabel} • {story.author}
              </button>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
