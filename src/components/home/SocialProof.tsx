import React from "react";
import { partnerLogos } from "@/data/site-content";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function SocialProof() {
  const marqueeItems = [...partnerLogos, ...partnerLogos, ...partnerLogos];

  return (
    <section className="relative py-10 md:py-14 bg-[#FFFFFF] border-b border-slate-200/80 overflow-hidden">
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-8 mb-6 text-center">
        <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
          Every Official Channel &amp; Deliverability Engine Connected Under One Roof
        </p>
      </ScrollReveal>

      {/* Smooth Infinite Channel Logo Marquee (Pauses cleanly on hover) */}
      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <div className="animate-marquee flex items-center gap-5 sm:gap-8 py-2">
          {marqueeItems.map((item, index) => (
            <div
              key={`${item.name}-${index}`}
              className="flex items-center gap-3 shrink-0 px-4 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 hover:border-[#EC4899]/45 hover:bg-white hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 group cursor-default"
            >
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center p-1.5 border border-slate-200/80 shrink-0 group-hover:scale-105 transition-transform">
                <img
                  src={item.logo}
                  alt={item.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="text-left">
                <span className="font-semibold text-sm text-[#061124] group-hover:text-[#DB2777] transition-colors block leading-tight">
                  {item.name}
                </span>
                <span className="text-[10px] text-slate-500 block">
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
