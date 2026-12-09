"use client";

import React from "react";
import {
  ShieldCheck,
  FileText,
  Lock,
  Cookie,
  CheckCircle2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { type LegalPageData } from "@/data/legal-content";

function getPageIcon(slug: string) {
  switch (slug) {
    case "/terms":
      return <FileText className="w-4 h-4" />;
    case "/privacy-policy":
      return <ShieldCheck className="w-4 h-4" />;
    case "/cookie-policy":
      return <Cookie className="w-4 h-4" />;
    case "/security-policy":
      return <Lock className="w-4 h-4" />;
    default:
      return <Sparkles className="w-4 h-4" />;
  }
}

export function LegalPageLayout({ data }: { data: LegalPageData }) {
  return (
    <MarketingPageShell showFinalCta={false}>
      {/* 1. Clean Light Editorial Header (Clears Fixed Navbar) */}
      <section className="pt-28 sm:pt-36 pb-14 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="max-w-4xl">
            <GradientBadge variant="light" icon={getPageIcon(data.slug)} className="mb-4">
              {data.badge}
            </GradientBadge>

            <h1 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-[1.1] mb-4">
              {data.titlePrefix}{" "}
              <span className="text-gradient-brand">{data.titleGradient}</span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-600 leading-relaxed max-w-3xl mb-6">
              {data.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="px-3 py-1 rounded-full bg-white border border-slate-200 font-semibold text-[#061124]">
                Last Updated: {data.lastUpdated}
              </span>
              <span>{data.effectiveNote}</span>
            </div>
          </ScrollReveal>

          {/* 3 Key Highlights */}
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
            {data.highlights.map((item) => (
              <SpotlightCard
                key={item.label}
                spotlightColor="rgba(236, 72, 153, 0.08)"
                borderGlow="rgba(249, 115, 22, 0.25)"
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#DB2777] block mb-1">
                    {item.label}
                  </span>
                  <div className="text-lg font-extrabold text-[#061124] mb-1">
                    {item.value}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.detail}</p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Sticky Sidebar TOC + Structured Clauses */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Sticky Navigation */}
            <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
              {/* On This Page */}
              <div className="p-6 rounded-3xl bg-[#F8FAFC] border border-slate-200/90">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-4">
                  ON THIS PAGE
                </span>
                <nav className="space-y-1.5">
                  {data.sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-white hover:text-[#061124] hover:shadow-2xs transition-all"
                    >
                      <span className="text-[10px] font-extrabold text-[#DB2777] w-5 shrink-0">
                        {section.number}
                      </span>
                      <span className="truncate">{section.title}</span>
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            {/* Right Policy Clauses */}
            <div className="lg:col-span-8 space-y-6">
              {data.table && (
                <div className="rounded-3xl bg-[#F8FAFC] border border-slate-200/90 p-6 sm:p-8 shadow-xs">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#061124] mb-4">
                    {data.table.title}
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="pb-3 pr-4 font-bold text-[#061124]">
                            {data.table.headers[0]}
                          </th>
                          <th className="pb-3 pr-4 font-bold text-[#061124]">
                            {data.table.headers[1]}
                          </th>
                          <th className="pb-3 font-bold text-[#061124]">
                            {data.table.headers[2]}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {data.table.rows.map((row) => (
                          <tr key={row.col1}>
                            <td className="py-3.5 pr-4 font-bold text-[#061124] align-top whitespace-nowrap">
                              {row.col1}
                            </td>
                            <td className="py-3.5 pr-4 align-top">
                              <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-pink-50 text-[#DB2777] border border-pink-200 whitespace-nowrap">
                                {row.col2}
                              </span>
                            </td>
                            <td className="py-3.5 text-slate-600 leading-relaxed align-top">
                              {row.col3}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {data.sections.map((section) => (
                <article
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-28 rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-8 shadow-xs"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[11px] font-extrabold text-[#061124]">
                      Section {section.number}
                    </span>
                    <h2 className="text-lg sm:text-2xl font-extrabold text-[#061124] tracking-tight">
                      {section.title}
                    </h2>
                  </div>

                  <div className="space-y-3 text-sm text-slate-600 leading-relaxed">
                    {section.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-5 space-y-2.5 pt-4 border-t border-slate-100">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.callout && (
                    <div className="mt-5 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/80 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span className="leading-relaxed font-medium">{section.callout}</span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MarketingPageShell>
  );
}
