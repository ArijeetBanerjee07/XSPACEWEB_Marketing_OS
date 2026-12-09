"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowUpRight, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { integrationCategories } from "@/data/site-content";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface AnimatedBeamProps {
  containerRef: React.RefObject<HTMLElement | null>;
  fromRefs: React.RefObject<Array<HTMLButtonElement | null>>;
  fromIndex: number;
  toRef: React.RefObject<HTMLElement | null>;
  curvature?: number;
  reverse?: boolean;
  duration?: number;
  delay?: number;
  gradientStartColor?: string;
  gradientStopColor?: string;
  isHighlighted?: boolean;
}

function AnimatedBeam({
  containerRef,
  fromRefs,
  fromIndex,
  toRef,
  curvature = 0,
  reverse = false,
  duration = 2.8,
  delay = 0,
  gradientStartColor = "#B91C54",
  gradientStopColor = "#F97316",
  isHighlighted = false,
}: AnimatedBeamProps) {
  const id = useId();
  const [pathD, setPathD] = useState("");
  const [dims, setDims] = useState({ width: 0, height: 0 });
  const [coords, setCoords] = useState({ x1: "0%", y1: "0%", x2: "100%", y2: "0%" });

  useEffect(() => {
    const updatePath = () => {
      const fromEl = fromRefs.current?.[fromIndex];
      if (!containerRef.current || !fromEl || !toRef.current) return;
      const cRect = containerRef.current.getBoundingClientRect();
      const aRect = fromEl.getBoundingClientRect();
      const bRect = toRef.current.getBoundingClientRect();

      setDims({ width: cRect.width, height: cRect.height });

      const startX = aRect.left - cRect.left + aRect.width / 2;
      const startY = aRect.top - cRect.top + aRect.height / 2;
      const endX = bRect.left - cRect.left + bRect.width / 2;
      const endY = bRect.top - cRect.top + bRect.height / 2;

      const controlX = (startX + endX) / 2;
      const controlY = (startY + endY) / 2 - curvature;
      setPathD(`M ${startX},${startY} Q ${controlX},${controlY} ${endX},${endY}`);
      setCoords({
        x1: `${startX}px`,
        y1: `${startY}px`,
        x2: `${endX}px`,
        y2: `${endY}px`,
      });
    };

    updatePath();
    const ro = new ResizeObserver(updatePath);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener("resize", updatePath);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updatePath);
    };
  }, [containerRef, fromRefs, fromIndex, toRef, curvature]);

  return (
    <svg
      fill="none"
      width={dims.width}
      height={dims.height}
      viewBox={`0 0 ${Math.max(dims.width, 1)} ${Math.max(dims.height, 1)}`}
      className="pointer-events-none absolute inset-0 z-0"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          x1={coords.x1}
          y1={coords.y1}
          x2={coords.x2}
          y2={coords.y2}
        >
          <stop offset="0%" stopColor={gradientStartColor} stopOpacity="0" />
          <stop offset="30%" stopColor={gradientStartColor} stopOpacity="0.9" />
          <stop offset="70%" stopColor={gradientStopColor} stopOpacity="1" />
          <stop offset="100%" stopColor={gradientStopColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      <path
        d={pathD}
        stroke={isHighlighted ? "#B91C54" : "#061124"}
        strokeWidth={isHighlighted ? 2 : 1.35}
        strokeOpacity={isHighlighted ? 0.25 : 0.08}
        strokeLinecap="round"
      />

      {pathD && (
        <motion.path
          d={pathD}
          stroke={`url(#${id})`}
          strokeWidth={isHighlighted ? 3 : 2.2}
          strokeLinecap="round"
          strokeDasharray="48 160"
          initial={{ strokeDashoffset: reverse ? 0 : 208 }}
          animate={{ strokeDashoffset: reverse ? 208 : 0 }}
          transition={{
            duration,
            delay,
            ease: "linear",
            repeat: Infinity,
            repeatType: "loop",
          }}
        />
      )}
    </svg>
  );
}

export function Integrations() {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const leftTools = integrationCategories.slice(0, 4);
  const rightTools = integrationCategories.slice(4, 8);
  const activeTool = integrationCategories[activeIndex];

  const curvatures = [-44, -14, 14, 44, -44, -14, 14, 44];

  return (
    <section
      id="integrations"
      className="relative py-24 md:py-32 bg-white border-t border-slate-200/80 overflow-hidden"
    >
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-8">
        <ScrollReveal className="text-center max-w-3xl mx-auto mb-14">
          <GradientBadge variant="light" icon={<Sparkles className="w-3.5 h-3.5" />} className="mb-4">
            OFFICIAL ECOSYSTEM &amp; CONNECTIVITY
          </GradientBadge>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight mb-4 leading-tight">
            Connect the tools{" "}
            <span className="text-gradient-brand">your team already uses.</span>
          </h2>

          <p className="text-slate-600 text-sm sm:text-lg leading-relaxed">
            Live OAuth 2.0 streams linking WhatsApp Cloud API, Meta Pages, Resend, and Cloudinary directly into one workspace. Hover or click any connector to inspect.
          </p>
        </ScrollReveal>

        {/* Animated Bi-Directional Integration Beam Hub */}
        <ScrollReveal delay={0.08}>
          <div
            ref={containerRef}
            className="relative rounded-[28px] bg-[#FAF9FC] border border-slate-200/90 p-5 sm:p-10 shadow-sm overflow-hidden"
          >
            {/* Subtle Radial Focal Atmosphere */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] rounded-full blur-3xl opacity-50"
              style={{
                background:
                  "radial-gradient(circle, rgba(185,28,84,0.10) 0%, rgba(249,115,22,0.06) 50%, transparent 75%)",
              }}
            />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-6 md:gap-10">
              {/* Left Channel Column */}
              <div className="grid grid-cols-2 md:grid-cols-1 gap-3 sm:gap-3.5">
                {leftTools.map((tool, i) => {
                  const isActive = activeIndex === i;
                  return (
                    <button
                      key={tool.name}
                      ref={(el) => {
                        nodeRefs.current[i] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setActiveIndex(i)}
                      onClick={() => setActiveIndex(i)}
                      className={`group flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-white border-[#B91C54]/50 shadow-md -translate-y-0.5"
                          : "bg-white/90 border-slate-200/90 hover:border-slate-300"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#FAF9FC] border border-slate-200/80 p-2 shrink-0 flex items-center justify-center">
                        <img
                          src={tool.logo}
                          alt={tool.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-[#061124] truncate">
                          {tool.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {tool.category}
                        </div>
                      </div>
                      <span className="hidden sm:inline-flex shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {tool.status}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Center Orchestration Node */}
              <div className="flex flex-col items-center justify-center py-2 md:py-0">
                <div
                  ref={centerRef}
                  className="relative z-10 w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#061124] border border-white/15 shadow-2xl shadow-[#B91C54]/20 flex flex-col items-center justify-center p-4"
                >
                  <div className="w-11 h-11 rounded-2xl bg-white p-2 mb-1.5 shadow-inner">
                    <img
                      src="/brand/logo-mark.png"
                      alt="GotYourSocials Core"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-[10px] font-bold tracking-wider uppercase text-white/90">
                    GYS Hub
                  </span>
                </div>
              </div>

              {/* Right Delivery & Roadmap Column */}
              <div className="grid grid-cols-2 md:grid-cols-1 gap-3 sm:gap-3.5">
                {rightTools.map((tool, j) => {
                  const idx = j + 4;
                  const isActive = activeIndex === idx;
                  const isComingSoon = tool.status === "Coming Soon";
                  return (
                    <button
                      key={tool.name}
                      ref={(el) => {
                        nodeRefs.current[idx] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => setActiveIndex(idx)}
                      className={`group flex items-center gap-3 px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        isActive
                          ? "bg-white border-[#B91C54]/50 shadow-md -translate-y-0.5"
                          : isComingSoon
                          ? "bg-white/75 border-slate-200/75 opacity-80 hover:opacity-100"
                          : "bg-white/90 border-slate-200/90 hover:border-slate-300"
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#FAF9FC] border border-slate-200/80 p-2 shrink-0 flex items-center justify-center">
                        <img
                          src={tool.logo}
                          alt={tool.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-[#061124] truncate">
                          {tool.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {tool.category}
                        </div>
                      </div>
                      <span
                        className={`hidden sm:inline-flex shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                          isComingSoon
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {tool.status}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Animated SVG Beams (Desktop / Tablet geometry) */}
            <div className="hidden md:block">
              {integrationCategories.map((tool, i) => (
                <AnimatedBeam
                  key={tool.name}
                  containerRef={containerRef}
                  fromRefs={nodeRefs}
                  fromIndex={i}
                  toRef={centerRef}
                  curvature={curvatures[i]}
                  reverse={i >= 4}
                  duration={2.4 + (i % 4) * 0.45}
                  delay={i * 0.2}
                  isHighlighted={activeIndex === i}
                  gradientStartColor={i >= 4 ? "#F97316" : "#B91C54"}
                  gradientStopColor={i >= 4 ? "#B91C54" : "#F97316"}
                />
              ))}
            </div>

            {/* Live Selected Connector Readout Bar */}
            <div className="relative z-10 mt-6 pt-5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 p-2 flex items-center justify-center">
                  <img src={activeTool.logo} alt={activeTool.name} className="w-full h-full object-contain" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#061124]">{activeTool.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        activeTool.status === "Coming Soon"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {activeTool.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {activeTool.category} • Encrypted workspace token storage with per-tenant isolation
                  </p>
                </div>
              </div>

              <Link
                href="/dashboard/integrations"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#061124] hover:bg-[#0D1E3B] text-white text-xs font-semibold transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#FB923C]" />
                <span>Open Integrations Hub</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
