"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ArrowRight,
  Clock,
  Sparkles,
  ShieldCheck,
  Send,
} from "lucide-react";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const onboardingChecklist = [
  {
    step: "01",
    title: "Connect Meta WhatsApp Cloud API",
    detail: "Authorize your own WABA phone number, sync Meta-approved templates, and test live sends in minutes.",
    logo: "/logos/whatsapp.svg",
    href: "/dashboard/whatsapp",
  },
  {
    step: "02",
    title: "Authorize Facebook Pages & Instagram",
    detail: "Use multi-tenant Meta OAuth 2.0 to schedule and publish posts with Cloudinary CDN image hosting.",
    logo: "/logos/instagram.svg",
    href: "/dashboard/social/accounts",
  },
  {
    step: "03",
    title: "Verify Domains, Contacts & Analytics",
    detail: "Run Reoon email hygiene, domain MX enrichment, and export 5 workspace CSV audit reports.",
    logo: "/logos/resend.svg",
    href: "/dashboard/analytics",
  },
];

export function Contact() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    company: "",
    channelFocus: "WhatsApp Cloud API + Social Publishing",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" className="relative py-24 md:py-32 bg-[#F8FAFC] border-t border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <ScrollReveal className="max-w-3xl mb-14">
          <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
            GUIDED WORKSPACE SETUP
          </GradientBadge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#061124] leading-[1.12]">
            Go Live Without{" "}
            <span className="text-gradient-brand">Setup Guesswork.</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
            Follow our built-in 3-step launch checklist inside GotYourSocials, or request a guided onboarding call for Meta App review, WABA setup, and team migration.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Real Workspace Launch Checklist with Spotlight Cards */}
          <ScrollReveal direction="left" className="lg:col-span-6 space-y-4">
            {onboardingChecklist.map((item) => (
              <SpotlightCard
                key={item.step}
                spotlightColor="rgba(236, 72, 153, 0.08)"
                borderGlow="rgba(249, 115, 22, 0.30)"
                className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 shrink-0">
                      <img src={item.logo} alt={item.title} loading="lazy" decoding="async" className="w-full h-full object-contain" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-[#061124]">
                          Step {item.step}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#061124]">{item.title}</h3>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">{item.detail}</p>
                    </div>
                  </div>

                  <Link
                    href={item.href}
                    className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-[#DB2777] hover:bg-pink-50 transition-colors"
                    title="Open module"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </SpotlightCard>
            ))}

            <div className="p-5 rounded-2xl bg-[#061124] text-white flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#FB923C]">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-300 font-medium">Meta &amp; DNS Onboarding Support</div>
                  <div className="text-sm font-bold text-white">Guided walkthroughs included</div>
                </div>
              </div>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white text-[#061124] hover:bg-slate-100 transition-colors"
              >
                <span>Start Now</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#DB2777]" />
              </Link>
            </div>
          </ScrollReveal>

          {/* Right Column: Interactive Onboarding Request */}
          <ScrollReveal direction="right" className="lg:col-span-6">
            <SpotlightCard
              spotlightColor="rgba(249, 115, 22, 0.06)"
              borderGlow="rgba(236, 72, 153, 0.25)"
              className="p-7 sm:p-9 rounded-3xl bg-white border border-slate-200 shadow-sm"
            >
              <div className="mb-6">
                <h3 className="text-xl sm:text-2xl font-bold text-[#061124] tracking-tight">
                  Request Guided Setup or Sandbox Access
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600">
                  Tell us which channels your workspace needs first and our team will prepare your onboarding checklist.
                </p>
              </div>

              {submitted ? (
                <div className="py-10 px-4 text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="text-lg font-bold text-[#061124]">Request Noted!</h4>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md">
                    We&apos;ve recorded your interest for <strong>{formData.channelFocus}</strong>. You can also jump right in by creating your workspace account now.
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                    <Link
                      href="/signup"
                      className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#061124] text-white hover:bg-[#0D1E3B]"
                    >
                      Create Workspace Account
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="px-4 py-2.5 rounded-full text-xs font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Edit Request
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="Arijeet Banerjee"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] focus:outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Work Email</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="name@company.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] focus:outline-none focus:border-[#EC4899]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Company / Brand</label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Your brand or agency"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] focus:outline-none focus:border-[#EC4899]"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Primary Channels</label>
                      <select
                        value={formData.channelFocus}
                        onChange={(e) => setFormData({ ...formData, channelFocus: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] focus:outline-none focus:border-[#EC4899]"
                      >
                        <option>WhatsApp Cloud API + Social Publishing</option>
                        <option>Meta Facebook &amp; Instagram Scheduling</option>
                        <option>Email Verification + Resend Domains</option>
                        <option>Full Agency Multi-Workspace Setup</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Setup Notes (Optional)</label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="e.g. Connecting our verified Facebook Business Manager and migrating 10k contacts..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] focus:outline-none focus:border-[#EC4899] resize-none"
                    />
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Zero spam • No credit card required
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-[#DB2777] to-[#F97316] hover:opacity-95 text-white shadow-sm cursor-pointer"
                    >
                      <span>Request Onboarding</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </SpotlightCard>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
