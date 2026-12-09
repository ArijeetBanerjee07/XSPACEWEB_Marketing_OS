"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Zap, Layers, Award } from "lucide-react";
import { motion } from "motion/react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const WAVE_WORDS = [
  "operational friction",
  "bounced emails",
  "unnecessary complexity",
  "rigid workflows",
  "disconnected tooling",
  "manual CSV exports",
];

const METRICS_ROW = [
  {
    icon: Award,
    value: "99.4%",
    label: "Verification Accuracy",
  },
  {
    icon: Layers,
    value: "4 Channels",
    label: "WhatsApp, Email, FB & IG",
  },
  {
    icon: Zap,
    value: "3x Faster",
    label: "Campaign Launch Speed",
  },
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Workspace Isolation",
  },
];

export function WaveGoodbyeSection() {
  const [activeWordIdx, setActiveWordIdx] = useState(2);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveWordIdx((prev) => (prev + 1) % WAVE_WORDS.length);
    }, 1300);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative py-20 md:py-28 bg-[#FAF9FC] border-t border-slate-200/80 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Top Row: "Wave goodbye to" + Smooth Fast Vertical Drum Wheel */}
        <ScrollReveal className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10 py-6">
          <div className="relative flex items-center gap-3 shrink-0">
            {/* Subtle Burst Accent Left of "Wave" */}
            <svg viewBox="0 0 24 28" className="w-5 h-6 text-[#061124]/60 -mr-1 -mt-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M12 2v5M4 7l3.5 3.5M2 16h5" strokeLinecap="round" />
            </svg>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#061124] tracking-tight whitespace-nowrap">
              Wave goodbye to
            </h2>

            {/* Curved Gradient Arrow Pointing to Active Phrase */}
            <svg
              viewBox="0 0 56 32"
              className="hidden md:block w-12 h-7 shrink-0"
              fill="none"
              aria-hidden
            >
              <defs>
                <linearGradient id="waveArrowGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#F97316" />
                  <stop offset="100%" stopColor="#B91C54" />
                </linearGradient>
              </defs>
              <path
                d="M4 18 C 12 4, 20 26, 28 12 C 34 4, 44 10, 50 22"
                stroke="url(#waveArrowGrad)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M44 22 L 51 23 L 50 15"
                stroke="#B91C54"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Continuous GPU-Composited Vertical Drum Wheel */}
          <div className="relative w-full max-w-md h-56 flex items-center justify-center md:justify-start [mask-image:linear-gradient(to_bottom,transparent_0%,black_24%,black_76%,transparent_100%)] select-none overflow-hidden">
            {WAVE_WORDS.map((word, index) => {
              // Signed circular slot offset in [-2, -1, 0, 1, 2, 3]
              const rawOffset = (index - activeWordIdx + WAVE_WORDS.length + 2) % WAVE_WORDS.length - 2;
              const isCenter = rawOffset === 0;
              const isNear = Math.abs(rawOffset) === 1;
              const isOuter = Math.abs(rawOffset) === 2;
              const isHiddenWrap = rawOffset === 3;

              const targetY = rawOffset * 44;
              const targetOpacity = isHiddenWrap ? 0 : isCenter ? 1 : isNear ? 0.52 : 0.22;
              const targetScale = isCenter ? 1 : isNear ? 0.88 : 0.78;

              return (
                <motion.button
                  key={word}
                  type="button"
                  initial={false}
                  animate={{
                    y: targetY,
                    opacity: targetOpacity,
                    scale: targetScale,
                  }}
                  transition={
                    isHiddenWrap
                      ? { duration: 0 }
                      : { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
                  }
                  onClick={() => setActiveWordIdx(index)}
                  style={{ originX: 0 }}
                  className={`absolute left-0 right-0 md:right-auto text-center md:text-left whitespace-nowrap cursor-pointer leading-tight ${
                    isCenter
                      ? "text-2xl sm:text-4xl lg:text-[2.5rem] font-extrabold text-gradient-brand z-20"
                      : isNear
                        ? "text-xl sm:text-3xl font-bold text-slate-600 hover:text-slate-900 z-10"
                        : isOuter
                          ? "text-lg sm:text-2xl font-bold text-slate-400 z-0"
                          : "pointer-events-none text-lg sm:text-2xl font-bold text-slate-300 z-0"
                  }`}
                >
                  {word}
                </motion.button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Bottom Credibility Strip (Cheerio Divider Timeline Nodes) */}
        <ScrollReveal delay={0.12} className="mt-14 pt-6 relative">
          <div className="hidden md:block absolute top-11 inset-x-12 h-px bg-slate-200" />
          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {METRICS_ROW.map((m) => {
              const Icon = m.icon;
              return (
                <div key={m.label} className="flex flex-col items-center">
                  <div className="w-11 h-11 rounded-full bg-[#061124] border-4 border-[#FAF9FC] shadow-md flex items-center justify-center text-white mb-3">
                    <Icon className="w-4 h-4 text-[#FB923C]" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#061124] tracking-tight">
                    {m.value}
                  </div>
                  <div className="text-xs text-slate-500 font-medium mt-0.5">{m.label}</div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
