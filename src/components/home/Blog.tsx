"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles, BookOpen, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { blogArticles } from "@/data/site-content";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const PLAYBOOK_NOTES: Record<number, string[]> = {
  1: [
    "Enforce SPF + 2048-bit DKIM + strict DMARC alignment per sending domain inside Settings → Domains.",
    "Run every newly imported CSV or Lead Finder export through Reoon SMTP + disposable hygiene before queuing sends.",
    "Keep workspace suppression synced automatically on every hard bounce or one-click unsubscribe.",
  ],
  2: [
    "Pair approved WhatsApp Business templates (utility/marketing) with verified Resend email sequences.",
    "Trigger follow-ups only when contacts have active channel opt-in consent stored inside GotYourSocials.",
    "Track read rates, email opens, and attribution outcomes together inside Workspace Analytics CSV reports.",
  ],
  3: [
    "Capture local business prospects via $0 OpenStreetMap or Google Places Lead Finder with automatic deduplication.",
    "Enrich corporate domain MX records, website titles, and E.164 country codes on import.",
    "Segment ready-to-launch lists into Email, WhatsApp, or Facebook/Instagram campaigns without CSV juggling.",
  ],
};

export function Blog() {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const featured = blogArticles[0];
  const secondary = blogArticles.slice(1);
  const activeArticle = blogArticles.find((a) => a.id === selectedId) || null;

  return (
    <section
      id="blog"
      className="relative py-24 md:py-32 bg-white border-t border-slate-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
              PLAYBOOKS &amp; CASE INSIGHTS
            </GradientBadge>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-tight">
              Ideas and insights for{" "}
              <span className="text-gradient-brand">smarter growth.</span>
            </h2>
          </div>
          <p className="text-slate-600 text-sm sm:text-base max-w-md leading-relaxed">
            Practical playbooks covering deliverability hygiene, Meta WABA orchestration, and lead enrichment. Click any story to read the breakdown.
          </p>
        </ScrollReveal>

        {/* Grovia-Inspired Asymmetric Editorial Grid */}
        <ScrollReveal delay={0.08} className="space-y-6">
          {/* Featured Top Wide Card */}
          <article
            onClick={() => setSelectedId(featured.id)}
            className="group cursor-pointer rounded-[28px] bg-[#FAF9FC] border border-slate-200/90 hover:border-[#B91C54]/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12 transition-all duration-300 hover:shadow-xl hover:shadow-black/5"
          >
            <div className="relative h-60 lg:h-auto lg:col-span-5 overflow-hidden">
              <Image
                src={featured.image}
                alt={featured.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                sizes="(max-width: 1024px) 100vw, 520px"
              />
              <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#061124]/85 backdrop-blur-md text-white text-[11px] font-semibold border border-white/15">
                {featured.category}
              </div>
            </div>

            <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                  <span className="font-bold text-[#B91C54] uppercase tracking-wider">Featured Playbook</span>
                  <span>•</span>
                  <span className="font-semibold text-[#061124]">{featured.author}</span>
                  <span>·</span>
                  <span>{featured.date}</span>
                </div>

                <h3 className="text-xl sm:text-3xl font-extrabold text-[#061124] group-hover:text-[#B91C54] transition-colors leading-snug mb-4">
                  {featured.title}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                  {featured.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-200/80 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B91C54]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Read Playbook Key Takeaways</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <span className="text-[11px] font-semibold text-slate-400">3 min read</span>
              </div>
            </div>
          </article>

          {/* Two Sleek Horizontal-Feeling Secondary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {secondary.map((article) => (
              <article
                key={article.id}
                onClick={() => setSelectedId(article.id)}
                className="group cursor-pointer rounded-[28px] bg-[#FAF9FC] border border-slate-200/90 hover:border-[#B91C54]/40 overflow-hidden flex flex-col sm:flex-row transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5"
              >
                <div className="relative h-48 sm:h-auto sm:w-44 lg:w-52 shrink-0 overflow-hidden">
                  <Image
                    src={article.image}
                    alt={article.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    sizes="(max-width: 768px) 100vw, 220px"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#061124]/85 backdrop-blur-md text-white text-[10px] font-semibold">
                    {article.category}
                  </div>
                </div>

                <div className="p-6 flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-[#061124]">{article.author}</span>
                      <span>·</span>
                      <span>{article.date}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#061124] group-hover:text-[#B91C54] transition-colors leading-snug mb-2">
                      {article.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/70 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#B91C54]">
                      <span>Read article</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </ScrollReveal>

        {/* Interactive Playbook Takeaways Drawer */}
        <AnimatePresence>
          {activeArticle && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.25 }}
              className="mt-6 rounded-3xl bg-[#061124] text-white p-6 sm:p-8 border border-slate-800 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FB923C]">
                    {activeArticle.category} Playbook Summary
                  </span>
                  <h4 className="text-lg sm:text-2xl font-bold text-white mt-1">
                    {activeArticle.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  aria-label="Close playbook summary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                {(PLAYBOOK_NOTES[activeArticle.id] || []).map((note, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed"
                  >
                    <span className="text-[10px] font-bold text-[#FB7185] uppercase tracking-wider block mb-1.5">
                      Key Step 0{idx + 1}
                    </span>
                    {note}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-xs text-slate-400">
                  Written by {activeArticle.author} • {activeArticle.date}
                </span>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#061124] hover:bg-slate-100 text-xs font-bold"
                >
                  <span>Apply Inside Workspace</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#B91C54]" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
