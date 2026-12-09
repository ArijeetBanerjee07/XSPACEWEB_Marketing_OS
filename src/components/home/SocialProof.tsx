import React from "react";
import { partnerLogos } from "@/data/site-content";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function SocialProof() {
  const marqueeItems = [...partnerLogos, ...partnerLogos, ...partnerLogos];

  return (
    <section className="relative py-10 md:py-14 bg-[#FFFFFF] border-b border-slate-200/70 overflow-hidden">
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-8 mb-7 text-center">
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
          Every Official Channel &amp; Deliverability Engine Connected Under One Roof
        </p>
      </ScrollReveal>

      {/* Cheerio-style borderless horizontal marquee: pauses cleanly when hovered */}
      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="animate-marquee flex items-center gap-10 sm:gap-16 py-2">
          {marqueeItems.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="flex items-center gap-3 shrink-0 opacity-70 hover:opacity-100 hover:scale-105 transition-all duration-200 group cursor-pointer"
            >
              <img
                src={item.logo}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="w-7 h-7 sm:w-8 sm:h-8 object-contain grayscale group-hover:grayscale-0 transition-all duration-200"
              />
              <div className="text-left">
                <span className="font-bold text-sm sm:text-base tracking-tight text-slate-700 group-hover:text-[#B91C54] transition-colors block leading-none">
                  {item.name}
                </span>
                <span className="text-[10px] font-medium text-slate-400 group-hover:text-slate-600 block mt-1">
                  {item.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
