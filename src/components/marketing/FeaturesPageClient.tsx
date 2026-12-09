"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Mail,
  MessageCircle,
  Share2,
  Database,
  GitBranch,
  Bot,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock,
  FileSpreadsheet,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal, StaggerContainer, StaggerItem } from "@/components/ui/ScrollReveal";
import { featureCategories, type FeatureCategory } from "@/data/pages-content";
import { deliverabilityChecks, integrationCategories } from "@/data/site-content";

function getCategoryIcon(id: string, className = "w-5 h-5") {
  switch (id) {
    case "email":
      return <Mail className={className} />;
    case "whatsapp":
      return <MessageCircle className={className} />;
    case "social":
      return <Share2 className={className} />;
    case "lead-intelligence":
      return <Database className={className} />;
    case "automation":
      return <GitBranch className={className} />;
    case "ai-agents":
      return <Bot className={className} />;
    case "analytics":
      return <BarChart3 className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

const spotlightDemos: Record<
  string,
  {
    badge: string;
    headline: string;
    metrics: { label: string; value: string }[];
    highlights: string[];
  }
> = {
  email: {
    badge: "Reoon + Resend Verified Pipeline",
    headline: "Zero-bounce list hygiene before every send",
    metrics: [
      { label: "Verification Accuracy", value: "99.4%" },
      { label: "Bounce Rate Target", value: "< 0.8%" },
      { label: "RBL Monitoring", value: "84 Servers" },
    ],
    highlights: [
      "Syntax, MX, disposable & catch-all checks",
      "SPF, DKIM & DMARC domain authentication",
      "Auto-suppression for unsubscribes & bounces",
    ],
  },
  whatsapp: {
    badge: "Official Meta Cloud API",
    headline: "Template-verified WhatsApp broadcasts at scale",
    metrics: [
      { label: "Consent Guard", value: "OPTED_IN Only" },
      { label: "Delivery Webhooks", value: "Real-Time" },
      { label: "Token Security", value: "AES-256" },
    ],
    highlights: [
      "Bring your own Meta WABA phone number",
      "One-click sync for approved Meta templates",
      "Variable mapping & media header support",
    ],
  },
  social: {
    badge: "Meta OAuth 2.0 + Cloudinary CDN",
    headline: "Schedule Facebook & Instagram from one calendar",
    metrics: [
      { label: "Facebook & IG", value: "Live" },
      { label: "Media Hosting", value: "Cloudinary CDN" },
      { label: "LinkedIn & X", value: "Coming Soon" },
    ],
    highlights: [
      "Unified monthly visual content calendar",
      "Multi-tenant Meta Graph API v21.0 publishing",
      "AI caption drafts & pre-publish previews",
    ],
  },
  "lead-intelligence": {
    badge: "CRM & Domain Enrichment",
    headline: "Clean, enriched contact profiles ready for action",
    metrics: [
      { label: "Phone Format", value: "E.164 Auto" },
      { label: "Domain Check", value: "Live MX" },
      { label: "Deduplication", value: "Built-In" },
    ],
    highlights: [
      "Bulk CSV import with automatic mapping",
      "Website metadata & MX domain enrichment",
      "Dynamic segments synced with verification",
    ],
  },
  automation: {
    badge: "Event-Driven Workflows",
    headline: "Branching logic across Email, WhatsApp & Social",
    metrics: [
      { label: "Acceleration", value: "4.8x Faster" },
      { label: "Branching", value: "True / False" },
      { label: "Execution Logs", value: "100% Auditable" },
    ],
    highlights: [
      "Consent & verification gate conditions",
      "Background job queues with retry handling",
      "Pre-built onboarding & re-engagement flows",
    ],
  },
  "ai-agents": {
    badge: "6 Specialized AI Assistants",
    headline: "Human-controlled AI across copy, triage & timing",
    metrics: [
      { label: "Draft Accuracy", value: "94%" },
      { label: "Lead Triage", value: "3.2x Faster" },
      { label: "Re-engagement", value: "+38%" },
    ],
    highlights: [
      "AI Email, WhatsApp & Social caption writers",
      "AI Lead Qualification & Follow-up assistants",
      "Goal-to-campaign outline orchestration",
    ],
  },
  analytics: {
    badge: "Unified Reporting & Audit",
    headline: "Cross-channel KPIs + 5-type CSV audit exports",
    metrics: [
      { label: "Audit Exports", value: "5 CSV Types" },
      { label: "Channel Scope", value: "All-in-One" },
      { label: "Webhook Sync", value: "Live Status" },
    ],
    highlights: [
      "Shared inbox & contact activity timeline",
      "Email, WhatsApp & Social funnel metrics",
      "One-click export for teams & agencies",
    ],
  },
};

function CategorySection({
  category,
  index,
}: {
  category: FeatureCategory;
  index: number;
}) {
  const isDark = category.id === "lead-intelligence";
  const isAltBg = !isDark && index % 2 === 1;

  const sectionBg = isDark
    ? "bg-[#061124] text-white border-t border-slate-800"
    : isAltBg
    ? "bg-[#F8FAFC] text-[#061124] border-t border-slate-200/80"
    : "bg-white text-[#061124] border-t border-slate-200/80";

  return (
    <section id={category.id} className={`relative py-20 md:py-28 scroll-mt-24 overflow-hidden ${sectionBg}`}>
      {isDark && (
        <>
          <div className="absolute -top-24 right-0 w-[480px] h-[300px] bg-gradient-to-bl from-[#EC4899]/15 via-[#F97316]/10 to-transparent rounded-full blur-[110px] pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1E293B22_1px,transparent_1px),linear-gradient(to_bottom,#1E293B22_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none opacity-40" />
        </>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8">
        {/* Category Header */}
        <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <GradientBadge
                variant={isDark ? "dark" : "light"}
                icon={getCategoryIcon(category.id, "w-3.5 h-3.5")}
                className={isDark ? "bg-white/10 border-white/15 text-slate-200" : ""}
              >
                {category.eyebrow}
              </GradientBadge>
            </div>

            <h2
              className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] mb-4 ${
                isDark ? "text-white" : "text-[#061124]"
              }`}
            >
              {category.heading}
            </h2>

            <p className={`text-sm sm:text-base leading-relaxed ${isDark ? "text-slate-300" : "text-slate-600"}`}>
              {category.description}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {category.logo && (
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center p-2.5 border ${
                  isDark
                    ? "bg-white/10 border-white/15"
                    : "bg-white border-slate-200 shadow-xs"
                }`}
              >
                <img src={category.logo} alt={category.shortLabel} className="w-full h-full object-contain" />
              </div>
            )}
            <Link
              href="/signup"
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-bold transition-all group ${
                isDark
                  ? "bg-white text-[#061124] hover:bg-slate-100"
                  : "bg-[#061124] text-white hover:bg-[#0D1E3B]"
              }`}
            >
              <span>Try {category.shortLabel}</span>
              <ArrowRight className="w-4 h-4 text-[#FB923C] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </ScrollReveal>

        {/* Feature Cards Grid */}
        <StaggerContainer
          staggerDelay={0.04}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
        >
          {category.items.map((item) => {
            const isComingSoon = item.status === "Coming Soon";
            return (
              <StaggerItem key={item.name} className="h-full">
                <SpotlightCard
                  spotlightColor={
                    isDark ? "rgba(236, 72, 153, 0.14)" : "rgba(236, 72, 153, 0.08)"
                  }
                  borderGlow={
                    isDark ? "rgba(249, 115, 22, 0.45)" : "rgba(249, 115, 22, 0.28)"
                  }
                  className={`h-full rounded-2xl p-6 border transition-all duration-300 ${
                    isDark
                      ? "bg-[#0B182E]/90 border-slate-800 hover:border-slate-700"
                      : "bg-white border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          isDark
                            ? "bg-white/5 text-slate-300 border-white/10"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        {item.tag || category.shortLabel}
                      </span>

                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border inline-flex items-center gap-1 ${
                          isComingSoon
                            ? isDark
                              ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                            : isDark
                            ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {isComingSoon ? (
                          <Clock className="w-2.5 h-2.5" />
                        ) : (
                          <CheckCircle2 className="w-2.5 h-2.5" />
                        )}
                        {item.status || "Live"}
                      </span>
                    </div>

                    <h3
                      className={`text-base sm:text-lg font-bold mb-2 leading-snug ${
                        isDark ? "text-white" : "text-[#061124]"
                      }`}
                    >
                      {item.name}
                    </h3>

                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isDark ? "text-slate-300" : "text-slate-600"
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Contextual Category Signature Strip */}
        {category.id === "email" && (
          <ScrollReveal delay={0.1} className="mt-8">
            <div className="p-6 rounded-2xl bg-[#061124] text-white border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {deliverabilityChecks.slice(0, 4).map((check) => (
                <div key={check.name} className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-slate-200">{check.name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                      {check.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{check.detail}</p>
                </div>
              ))}
            </div>
          </ScrollReveal>
        )}

        {category.id === "analytics" && (
          <ScrollReveal delay={0.1} className="mt-8">
            <div className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-pink-50 border border-pink-200 text-[#DB2777] flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#061124]">
                    5-Type Workspace CSV Audit Reports
                  </h4>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Export Contacts, Email Verification, Email Campaigns, WhatsApp Broadcasts, and Social Publishing logs anytime.
                  </p>
                </div>
              </div>
              <Link
                href="/signup"
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#DB2777] to-[#F97316] text-white hover:opacity-95 transition-opacity shrink-0"
              >
                Explore Reports in Workspace
              </Link>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}

export function FeaturesPageClient() {
  const [activeTab, setActiveTab] = useState<string>("email");
  const activeCategory =
    featureCategories.find((cat) => cat.id === activeTab) || featureCategories[0];
  const activeDemo = spotlightDemos[activeTab] || spotlightDemos.email;

  return (
    <MarketingPageShell>
      {/* 1. Interactive Module Spotlight Switcher */}
      <section className="pt-28 sm:pt-36 pb-16 md:pb-24 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <GradientBadge variant="light" icon={<Zap className="w-3.5 h-3.5" />} className="mb-3">
                PLATFORM CAPABILITIES
              </GradientBadge>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-[1.12]">
                Everything Your Marketing Needs.{" "}
                <span className="text-gradient-brand">Working Together.</span>
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 max-w-md">
              Select a capability below to preview live architecture, channel safeguards, and operational metrics.
            </p>
          </ScrollReveal>

          {/* Quick-Jump Pills Bar */}
          <div className="flex flex-wrap items-center gap-2 mb-10">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
              Jump to module:
            </span>
            {featureCategories.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white hover:bg-slate-100 text-[#061124] border border-slate-200 shadow-2xs transition-colors"
              >
                {getCategoryIcon(cat.id, "w-3.5 h-3.5 text-[#DB2777]")}
                <span>{cat.shortLabel}</span>
              </a>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Selector */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {featureCategories.map((cat) => {
                const isActive = cat.id === activeTab;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveTab(cat.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 cursor-pointer ${
                      isActive
                        ? "bg-white border-[#EC4899] shadow-lg shadow-pink-500/10"
                        : "bg-white/75 border-slate-200 hover:border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isActive
                            ? "bg-gradient-to-br from-[#DB2777] to-[#F97316] text-white"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {getCategoryIcon(cat.id, "w-4 h-4")}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-[#061124] truncate">
                          {cat.shortLabel}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {cat.items.length} integrated capabilities
                        </div>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                        isActive
                          ? "bg-pink-50 text-[#DB2777] border border-pink-200"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      Preview
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Interactive Preview Panel */}
            <div className="lg:col-span-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCategory.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-slate-200/50 p-6 sm:p-9"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      {activeCategory.logo && (
                        <div className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2">
                          <img
                            src={activeCategory.logo}
                            alt={activeCategory.shortLabel}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      )}
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#DB2777] block">
                          {activeDemo.badge}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-black text-[#061124]">
                          {activeCategory.heading}
                        </h3>
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Workspace Ready
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed mb-6">
                    {activeCategory.description}
                  </p>

                  {/* 3 Metric KPI Tiles */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                    {activeDemo.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className="p-4 rounded-2xl bg-[#061124] text-white border border-slate-800"
                      >
                        <div className="text-[11px] text-slate-400 font-medium mb-1">
                          {metric.label}
                        </div>
                        <div className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#F9A8D4] to-[#FB923C]">
                          {metric.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Highlights */}
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 mb-6 space-y-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                      {activeDemo.headline}
                    </span>
                    {activeDemo.highlights.map((h) => (
                      <div key={h} className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={`#${activeCategory.id}`}
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#061124] hover:text-[#DB2777] transition-colors"
                    >
                      <span>See all {activeCategory.items.length} {activeCategory.shortLabel} features</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>

                    <Link
                      href="/signup"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold bg-gradient-to-r from-[#DB2777] to-[#F97316] text-white hover:opacity-95 shadow-sm"
                    >
                      <span>Start Using {activeCategory.shortLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 3. All 7 Feature Category Sections */}
      {featureCategories.map((category, idx) => (
        <CategorySection key={category.id} category={category} index={idx} />
      ))}

      {/* 4. Supported Ecosystem Strip */}
      <section className="py-16 bg-[#F8FAFC] border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-6">
            Official APIs &amp; Ecosystem Integrations
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {integrationCategories.map((item) => (
              <div
                key={item.name}
                className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs"
              >
                <img src={item.logo} alt={item.name} className="w-5 h-5 object-contain" />
                <span className="text-xs font-bold text-[#061124]">{item.name}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    item.status === "Coming Soon"
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingPageShell>
  );
}
