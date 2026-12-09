"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const FOUNDER_STORY_IMAGE =
  "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=1200&q=80";

const CULTURE_CAROUSEL_IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80",
    alt: "GotYourSocials product and growth team collaborating around laptops",
    caption: "Cross-functional sprints & product shipping",
  },
  {
    src: "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1200&q=80",
    alt: "Startup leadership aligned on campaign orchestration",
    caption: "Customer-first strategy discussions",
  },
  {
    src: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80",
    alt: "Team workshop on workflow design and deliverability",
    caption: "Weekly delivery & workflow reviews",
  },
  {
    src: "https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&w=1200&q=80",
    alt: "Engineering team building real-time analytics and verification pipelines",
    caption: "Zero-bloat engineering culture",
  },
  {
    src: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1200&q=80",
    alt: "Team quarterly planning and offsite kickoff",
    caption: "Quarterly planning & team offsites",
  },
];

export function AboutStorySection() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const goTo = (nextIdx: number, dir: 1 | -1) => {
    setDirection(dir);
    setSlideIdx(
      (nextIdx + CULTURE_CAROUSEL_IMAGES.length) % CULTURE_CAROUSEL_IMAGES.length
    );
  };

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setSlideIdx((prev) => (prev + 1) % CULTURE_CAROUSEL_IMAGES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused]);

  const currentSlide = CULTURE_CAROUSEL_IMAGES[slideIdx];

  return (
    <section className="relative py-20 md:py-28 bg-white border-t border-slate-200/80 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 space-y-24 md:space-y-32">
        {/* Block 1: About Us — Static Photo Right, Narrative Left */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <ScrollReveal direction="left" className="lg:col-span-6 space-y-5 text-left">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-[#061124] shadow-2xs">
              About Us
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#061124] tracking-tight leading-[1.12]">
              The Story Behind{" "}
              <span className="text-gradient-brand">GotYourSocials</span>
            </h2>

            <p className="text-base sm:text-lg font-bold text-[#061124]">
              It Started With a Simple Thought.
            </p>

            <div className="space-y-3.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              <p>
                With 6+ years of combined experience, we&apos;ve seen how businesses struggle to manage marketing across multiple platforms, tools, and workflows. Too much time goes into switching between tools, leaving less time for what really matters — growth.
              </p>
              <p className="font-semibold text-[#061124]">
                We believed there had to be a better way.
              </p>
              <p>
                That&apos;s why we started GotYourSocials with one shared vision: to bring everything businesses need for marketing into one connected workspace.
              </p>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" className="lg:col-span-6 relative">
            {/* Soft Blush Ivory Ambient Glow matching Cheerio photo framing */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-6 -left-6 w-56 h-56 rounded-full blur-2xl opacity-75"
              style={{
                background:
                  "radial-gradient(circle, rgba(254, 215, 195, 0.7) 0%, rgba(252, 231, 243, 0.5) 55%, transparent 100%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-3 w-full h-full rounded-2xl bg-[#FDEBF2]/70"
            />

            <div className="relative aspect-[16/11] w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-[0_20px_50px_-15px_rgba(6,17,36,0.14)] bg-slate-100">
              <Image
                src={FOUNDER_STORY_IMAGE}
                alt="GotYourSocials leadership team collaborating in office"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            </div>
          </ScrollReveal>
        </div>

        {/* Block 2: Life At GotYourSocials — 5-Image Interactive Carousel Left, Story Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <ScrollReveal direction="left" className="lg:col-span-6 relative order-2 lg:order-1">
            {/* Soft Blush/Peach Corner Offset Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 -left-3 right-6 bottom-6 rounded-2xl bg-[#FFF1EE]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 -left-4 w-48 h-48 rounded-full blur-2xl opacity-70"
              style={{
                background:
                  "radial-gradient(circle, rgba(252, 231, 243, 0.8) 0%, transparent 72%)",
              }}
            />

            <div
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              className="relative aspect-[16/11] w-full rounded-2xl overflow-hidden border border-slate-200/80 shadow-[0_20px_50px_-15px_rgba(6,17,36,0.14)] bg-slate-900 select-none"
            >
              <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                <motion.div
                  key={currentSlide.src}
                  custom={direction}
                  initial={{ x: direction > 0 ? "100%" : "-100%", opacity: 0.4 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: direction > 0 ? "-100%" : "100%", opacity: 0.4 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 560px"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent" />
                </motion.div>
              </AnimatePresence>

              {/* Prev / Next Navigation Arrows */}
              <button
                type="button"
                onClick={() => goTo(slideIdx - 1, -1)}
                aria-label="Previous team photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#061124] flex items-center justify-center shadow-md backdrop-blur-xs transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => goTo(slideIdx + 1, 1)}
                aria-label="Next team photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#061124] flex items-center justify-center shadow-md backdrop-blur-xs transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* 5-Dot Indicator Pill at Bottom Center (Cheerio pattern) */}
              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15">
                {CULTURE_CAROUSEL_IMAGES.map((item, idx) => {
                  const isActive = idx === slideIdx;
                  return (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => goTo(idx, idx >= slideIdx ? 1 : -1)}
                      aria-label={`View slide ${idx + 1}`}
                      className={`rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? "w-5 h-2 bg-white"
                          : "w-2 h-2 bg-white/45 hover:bg-white/75"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right" className="lg:col-span-6 space-y-5 text-left order-1 lg:order-2">
            <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-[#061124] shadow-2xs">
              Our Philosophy
            </span>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold text-[#061124] tracking-tight leading-[1.12]">
              Marketing Without{" "}
              <span className="text-gradient-brand">Multitasking.</span>
            </h2>

            <div className="space-y-3.5 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              <p>
                From social media publishing and WhatsApp campaigns to email marketing, lead generation, and automation, we&apos;re bringing it all together under one platform.
              </p>
              <p>
                Less time managing tools. More time building connections, creating opportunities, and growing businesses.
              </p>
              <p className="font-semibold text-[#B91C54]">
                And this is just the beginning.
              </p>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
