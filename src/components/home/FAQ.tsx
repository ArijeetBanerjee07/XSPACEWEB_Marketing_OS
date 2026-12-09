"use client";

import React, { useState } from "react";
import { ChevronDown, MessageCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { faqItems } from "@/data/site-content";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faqs" className="relative py-24 md:py-32 bg-[#FAF9FC] border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Title & Contact CTA */}
          <ScrollReveal direction="left" className="lg:col-span-5 text-left">
            <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
              FREQUENTLY ASKED QUESTIONS
            </GradientBadge>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-tight mb-4">
              Got Questions?
            </h2>

            <p className="text-slate-600 text-base leading-relaxed mb-8">
              Everything you need to know about using GotYourSocials, from email verification and
              WhatsApp Cloud API to Meta social publishing and enrichment.
            </p>

            <div className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs text-left">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[#FDF2F6] text-[#B91C54] border border-pink-200/80 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#061124] text-sm">Need custom advice?</h3>
                  <p className="text-xs text-slate-500">Our team responds in &lt;10 minutes.</p>
                </div>
              </div>
              <a
                href="#contact"
                className="w-full py-2.5 px-4 rounded-full bg-[#061124] hover:bg-[#0D1E3B] text-white text-xs font-bold transition-colors flex items-center justify-center gap-2"
              >
                <span>Talk with Our Team</span>
              </a>
            </div>
          </ScrollReveal>

          {/* Right Column: Interactive Accordion */}
          <ScrollReveal direction="right" className="lg:col-span-7 space-y-3.5">
            {faqItems.map((item, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className={`rounded-2xl transition-all duration-300 border ${
                    isOpen
                      ? "bg-white border-[#B91C54]/40 shadow-md shadow-pink-500/5"
                      : "bg-white/90 border-slate-200/90 hover:border-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    aria-expanded={isOpen}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-bold text-base sm:text-lg text-[#061124]">
                      {item.question}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 ${
                        isOpen
                          ? "rotate-180 bg-[#FDF2F6] text-[#B91C54]"
                          : "bg-[#FAF9FC] text-slate-500 border border-slate-200/80"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-6 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
