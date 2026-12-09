"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function FinalCTA() {
  return (
    <section className="relative py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <ScrollReveal>
          {/* Deep Navy GotYourSocials Stage */}
          <div className="relative rounded-[32px] sm:rounded-[40px] bg-[#061124] p-10 sm:p-16 lg:p-20 text-center shadow-2xl overflow-hidden border border-slate-800">
            {/* Subtle warm logo glow */}
            <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[620px] h-[280px] bg-gradient-to-r from-[#EC4899]/15 via-[#F97316]/12 to-[#F59E0B]/10 rounded-full blur-[110px] pointer-events-none" />

            {/* Eyebrow */}
            <div className="relative z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-slate-200 text-xs font-semibold mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#FB923C]" />
              <span>MARKETING WITHOUT MULTITASKING</span>
            </div>

            {/* Headline */}
            <h2 className="relative z-10 text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] mb-6 max-w-3xl mx-auto">
              Your Next Stage of Growth Starts Here.
            </h2>

            {/* Supporting Copy */}
            <p className="relative z-10 max-w-2xl mx-auto text-slate-300 text-sm sm:text-lg mb-10 leading-relaxed font-normal">
              One connected workspace for WhatsApp Cloud API, Meta social publishing, email verification, and cross-channel reporting.
            </p>

            {/* Action Buttons */}
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
              <Link
                href="/signup"
                className="px-8 py-4 rounded-full text-sm font-bold bg-white text-[#061124] hover:bg-slate-100 transition-colors shadow-xl shadow-black/30 flex items-center gap-2 group"
              >
                <span>Get Started with GotYourSocials</span>
                <ArrowUpRight className="w-4 h-4 text-[#DB2777] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/contact"
                className="px-8 py-4 rounded-full text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 backdrop-blur-md transition-all hover:scale-105 active:scale-95"
              >
                <span>Contact Our Team</span>
              </Link>
            </div>

            {/* Supporting Text from SECTION 10 */}
            <div className="relative z-10 text-xs text-slate-400 font-medium">
              <span>Build meaningful customer relationships — powered by smarter marketing technology.</span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
