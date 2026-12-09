"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  Briefcase,
  Wrench,
  Handshake,
  CheckCircle2,
  ArrowRight,
  Clock,
  ShieldCheck,
  Send,
  Sparkles,
  Mail,
} from "lucide-react";
import { MarketingPageShell } from "@/components/marketing/MarketingPageShell";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { contactOptions } from "@/data/pages-content";
import { faqItems } from "@/data/site-content";

const onboardingChecklist = [
  {
    step: "01",
    title: "Connect Meta WhatsApp Cloud API",
    detail:
      "Authorize your own WABA phone number, sync Meta-approved templates, and test live sends in minutes.",
    logo: "/logos/whatsapp.svg",
    href: "/dashboard/whatsapp",
  },
  {
    step: "02",
    title: "Authorize Facebook Pages & Instagram",
    detail:
      "Use multi-tenant Meta OAuth 2.0 to schedule and publish posts with Cloudinary CDN image hosting.",
    logo: "/logos/instagram.svg",
    href: "/dashboard/social/accounts",
  },
  {
    step: "03",
    title: "Verify Domains, Contacts & Analytics",
    detail:
      "Run Reoon email hygiene, domain MX enrichment, and export 5 workspace CSV audit reports.",
    logo: "/logos/resend.svg",
    href: "/dashboard/analytics",
  },
];

function getOptionIcon(id: string) {
  switch (id) {
    case "general":
      return <MessageSquare className="w-5 h-5" />;
    case "sales":
      return <Briefcase className="w-5 h-5" />;
    case "support":
      return <Wrench className="w-5 h-5" />;
    case "partnerships":
      return <Handshake className="w-5 h-5" />;
    default:
      return <Mail className="w-5 h-5" />;
  }
}

export function ContactPageClient() {
  const [selectedOption, setSelectedOption] = useState<string>("sales");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    company: "",
    subject: contactOptions[1].subject,
    channelFocus: "WhatsApp Cloud API + Social Publishing",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSelectOption = (optionId: string) => {
    setSelectedOption(optionId);
    const match = contactOptions.find((o) => o.id === optionId);
    if (match) {
      setFormData((prev) => ({
        ...prev,
        subject: match.subject,
      }));
    }
    setSubmitted(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const activeOption =
    contactOptions.find((o) => o.id === selectedOption) || contactOptions[0];

  return (
    <MarketingPageShell showFinalCta={false}>
      {/* 1. 4 Interactive Contact Option Cards */}
      <section className="pt-28 sm:pt-36 pb-16 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-3">
                CHOOSE HOW WE CAN HELP
              </GradientBadge>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[#061124] tracking-tight">
                Select a Team to Connect With.
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Click any topic below to pre-configure your inquiry form.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {contactOptions.map((opt) => {
              const isSelected = opt.id === selectedOption;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectOption(opt.id)}
                  className={`text-left p-6 rounded-2xl border transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? "bg-white border-2 border-[#EC4899] shadow-xl shadow-pink-500/10 -translate-y-0.5"
                      : "bg-[#F8FAFC] border-slate-200 hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                          isSelected
                            ? "bg-gradient-to-br from-[#DB2777] to-[#F97316] text-white"
                            : "bg-white border border-slate-200 text-[#061124]"
                        }`}
                      >
                        {getOptionIcon(opt.id)}
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isSelected
                            ? "bg-pink-50 text-[#DB2777] border border-pink-200"
                            : "bg-white text-slate-500 border border-slate-200"
                        }`}
                      >
                        {opt.badge}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#061124] mb-1.5">
                      {opt.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mb-3">
                      {opt.description}
                    </p>
                    <a
                      href={`mailto:${opt.email}`}
                      onClick={(e) => e.stopPropagation()}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold mb-4 transition-colors hover:underline ${
                        isSelected
                          ? "text-[#DB2777]"
                          : "text-[#061124] hover:text-[#DB2777]"
                      }`}
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>{opt.email}</span>
                    </a>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                    <span>{opt.sla}</span>
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isSelected ? "text-[#DB2777]" : "text-slate-400"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Main 2-Column Contact Form + Onboarding Checklist */}
      <section className="py-20 md:py-28 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Guided Setup Checklist & SLA */}
            <ScrollReveal direction="left" className="lg:col-span-5 space-y-4">
              <div className="mb-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#DB2777] block mb-1">
                  GUIDED WORKSPACE SETUP
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#061124] tracking-tight">
                  Go Live Without Setup Guesswork.
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                  Follow our 3-step launch path or share your timeline on the right for a guided Meta WABA, DNS, and migration session.
                </p>
              </div>

              {onboardingChecklist.map((item) => (
                <SpotlightCard
                  key={item.step}
                  spotlightColor="rgba(236, 72, 153, 0.08)"
                  borderGlow="rgba(249, 115, 22, 0.28)"
                  className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 shrink-0">
                        <img
                          src={item.logo}
                          alt={item.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-[#061124] inline-block mb-1">
                          Step {item.step}
                        </span>
                        <h3 className="text-sm font-bold text-[#061124]">{item.title}</h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={item.href}
                      className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-[#DB2777] hover:bg-pink-50 transition-colors"
                      title="Open workspace module"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </SpotlightCard>
              ))}

              <div className="p-6 rounded-2xl bg-[#061124] text-white space-y-4 border border-slate-800 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#FB923C]">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-300 font-medium">
                      Active Inquiry Category: {activeOption.title}
                    </div>
                    <div className="text-sm font-bold text-white">{activeOption.sla}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Need help with Meta Business Manager verification, WABA template approval, or Resend SPF/DKIM/DMARC records? Our onboarding team guides you step-by-step.
                </p>
              </div>
            </ScrollReveal>

            {/* Right Column: Interactive Contact Form */}
            <ScrollReveal direction="right" className="lg:col-span-7">
              <SpotlightCard
                spotlightColor="rgba(249, 115, 22, 0.06)"
                borderGlow="rgba(236, 72, 153, 0.28)"
                className="p-7 sm:p-10 rounded-3xl bg-white border border-slate-200 shadow-md"
              >
                <div className="mb-7 pb-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#DB2777] block mb-1">
                      {activeOption.title}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-[#061124] tracking-tight">
                      Tell Us What You&apos;re Looking For.
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200">
                    {activeOption.badge}
                  </span>
                </div>

                {submitted ? (
                  <div className="py-10 px-4 text-center flex flex-col items-center justify-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#061124]">
                      Message Received!
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md leading-relaxed">
                      Thank you for contacting GotYourSocials. Your message has been received for{" "}
                      <strong className="text-[#061124]">{activeOption.title}</strong> ({formData.channelFocus}).
                    </p>
                    <div className="w-full max-w-md p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs text-slate-600 space-y-1">
                      <div>
                        <span className="font-bold text-[#061124]">Contact:</span> {formData.fullName} ({formData.email})
                      </div>
                      <div>
                        <span className="font-bold text-[#061124]">Subject:</span> {formData.subject}
                      </div>
                    </div>
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                      <Link
                        href="/signup"
                        className="px-6 py-3 rounded-full text-xs sm:text-sm font-bold bg-[#061124] text-white hover:bg-[#0D1E3B] transition-colors"
                      >
                        Create Workspace Account
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="px-5 py-3 rounded-full text-xs sm:text-sm font-semibold border border-slate-300 text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Send Another Message
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Full Name *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          required
                          value={formData.fullName}
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          placeholder="Arijeet Banerjee"
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] text-xs sm:text-sm focus:outline-none focus:border-[#EC4899] focus:bg-white transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Work Email *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] text-xs sm:text-sm focus:outline-none focus:border-[#EC4899] focus:bg-white transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-company" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Company Name
                        </label>
                        <input
                          id="contact-company"
                          type="text"
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                          placeholder="Your brand or agency"
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] text-xs sm:text-sm focus:outline-none focus:border-[#EC4899] focus:bg-white transition-colors"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-channel" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Primary Channels
                        </label>
                        <select
                          id="contact-channel"
                          value={formData.channelFocus}
                          onChange={(e) =>
                            setFormData({ ...formData, channelFocus: e.target.value })
                          }
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] text-xs sm:text-sm focus:outline-none focus:border-[#EC4899] focus:bg-white transition-colors"
                        >
                          <option>WhatsApp Cloud API + Social Publishing</option>
                          <option>Meta Facebook &amp; Instagram Scheduling</option>
                          <option>Email Verification + Resend Domains</option>
                          <option>Full Agency Multi-Workspace Setup</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Subject *
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="How can we help?"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] text-xs sm:text-sm focus:outline-none focus:border-[#EC4899] focus:bg-white transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Your Message *
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Tell us about your team size, current marketing tools, monthly email/WhatsApp volume, or questions..."
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-[#061124] text-xs sm:text-sm focus:outline-none focus:border-[#EC4899] focus:bg-white transition-colors resize-none"
                      />
                    </div>

                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        Zero spam • Workspace data stays private
                      </span>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold bg-gradient-to-r from-[#DB2777] to-[#F97316] hover:opacity-95 text-white shadow-md cursor-pointer transition-opacity"
                      >
                        <span>Send Message</span>
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}
              </SpotlightCard>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 4. Quick Helpful Answers Strip */}
      <section className="py-16 md:py-20 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#DB2777] block mb-1">
                QUICK ANSWERS
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#061124]">
                Common Onboarding Questions
              </h2>
            </div>
            <Link
              href="/#faqs"
              className="text-xs sm:text-sm font-bold text-[#DB2777] hover:underline inline-flex items-center gap-1"
            >
              <span>View All FAQs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {faqItems.slice(0, 4).map((faq) => (
              <div
                key={faq.question}
                className="p-6 rounded-2xl bg-[#F8FAFC] border border-slate-200/90"
              >
                <h3 className="text-sm sm:text-base font-bold text-[#061124] mb-2">
                  {faq.question}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </MarketingPageShell>
  );
}
