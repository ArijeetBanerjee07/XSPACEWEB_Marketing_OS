"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import {
  GitBranch,
  Zap,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  UserPlus,
  ShieldCheck,
  Mail,
  Share2,
  Calendar,
  Ban,
  Play,
  Pause,
} from "lucide-react";
import { GradientBadge } from "@/components/ui/GradientBadge";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

type WorkflowKey = "whatsapp-flow" | "social-flow" | "email-flow";

const workflows: Record<
  WorkflowKey,
  {
    label: string;
    logo: string;
    triggerTitle: string;
    triggerDesc: string;
    conditionLeft: string;
    conditionOp: string;
    conditionRight: string;
    trueBranchTag: string;
    trueTitle: string;
    trueDesc: string;
    falseBranchTag: string;
    falseTitle: string;
    falseDesc: string;
  }
> = {
  "whatsapp-flow": {
    label: "WhatsApp Cloud Flow",
    logo: "/logos/whatsapp.svg",
    triggerTitle: "New Opted-In Contact Added",
    triggerDesc: "Triggered via CSV import, web form, or Contacts CRM with E.164 +91 phone check.",
    conditionLeft: "whatsappConsent",
    conditionOp: "equals",
    conditionRight: "OPTED_IN & Template Approved",
    trueBranchTag: "Send Live",
    trueTitle: "Dispatch Meta Template via Cloud API",
    trueDesc: "Sends approved WABA template with {{1}} variables & tracks delivered/read webhooks.",
    falseBranchTag: "Protect",
    falseTitle: "Exclude & Log Pending Consent",
    falseDesc: "Holds contact safely from WhatsApp sends until explicit opt-in is verified.",
  },
  "social-flow": {
    label: "Meta Social Publishing",
    logo: "/logos/instagram.svg",
    triggerTitle: "Post Scheduled in Composer",
    triggerDesc: "Campaign asset uploaded to Cloudinary HTTPS CDN & previewed per channel.",
    conditionLeft: "channelScope",
    conditionOp: "has",
    conditionRight: "FB Page + IG Business Linked",
    trueBranchTag: "Publish",
    trueTitle: "Publish via Meta Graph API v21.0",
    trueDesc: "Publishes simultaneously to authorized Facebook Pages and Instagram Business feed.",
    falseBranchTag: "Calendar",
    falseTitle: "Hold in Draft & Notify Workspace",
    falseDesc: "Keeps post in Content Calendar with actionable Meta OAuth reconnect prompt.",
  },
  "email-flow": {
    label: "Email Hygiene & Send",
    logo: "/logos/resend.svg",
    triggerTitle: "Campaign Audience Selected",
    triggerDesc: "Runs pre-send list check across workspace contacts, lists, and segments.",
    conditionLeft: "reoonStatus",
    conditionOp: "is",
    conditionRight: "VALID & Domain Verified",
    trueBranchTag: "Deliver",
    trueTitle: "Send via Verified Resend Domain",
    trueDesc: "Signs with SPF, DKIM & DMARC and tracks opens, clicks & bounces cleanly.",
    falseBranchTag: "Suppress",
    falseTitle: "Auto-Suppress Risky & Invalid",
    falseDesc: "Blocks bounced, disposable, and unsubscribed recipients to guard sender score.",
  },
};

function VerticalAnimatedBeam({ active }: { active: boolean }) {
  const gradId = useId();
  return (
    <div className="relative h-10 w-8 flex items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 32 40" className="w-full h-full overflow-visible" fill="none">
        <defs>
          <linearGradient id={gradId} x1="16" y1="0" x2="16" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EC4899" stopOpacity="0" />
            <stop offset="50%" stopColor="#EC4899" stopOpacity="1" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <path d="M16 0 V40" stroke="#CBD5E1" strokeWidth="1.75" strokeDasharray="3 3" />
        <motion.path
          d="M16 0 V40"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="12 28"
          initial={{ strokeDashoffset: 40 }}
          animate={{ strokeDashoffset: active ? 0 : 40 }}
          transition={{
            duration: 1.4,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </svg>
    </div>
  );
}

function SplitAnimatedBeam({ active }: { active: boolean }) {
  const leftId = useId();
  const rightId = useId();

  return (
    <div className="w-full max-w-3xl" aria-hidden="true">
      {/* Desktop curved split SVG (mirrors 21st.dev AnimatedBeam) */}
      <div className="hidden md:block h-14 w-full">
        <svg
          viewBox="0 0 600 56"
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          fill="none"
        >
          <defs>
            <linearGradient id={leftId} x1="300" y1="0" x2="150" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#EC4899" stopOpacity="0.1" />
              <stop offset="55%" stopColor="#10B981" stopOpacity="1" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id={rightId} x1="300" y1="0" x2="450" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F97316" stopOpacity="0.1" />
              <stop offset="55%" stopColor="#64748B" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#061124" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Left True Path */}
          <path
            d="M300 0 V20 Q300 28 292 28 H158 Q150 28 150 36 V56"
            stroke="#CBD5E1"
            strokeWidth="1.75"
            strokeDasharray="4 4"
          />
          <motion.path
            d="M300 0 V20 Q300 28 292 28 H158 Q150 28 150 36 V56"
            stroke={`url(#${leftId})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="24 76"
            initial={{ strokeDashoffset: 100 }}
            animate={{ strokeDashoffset: active ? 0 : 100 }}
            transition={{ duration: 1.9, repeat: Infinity, ease: "linear" }}
          />

          {/* Right Else Path */}
          <path
            d="M300 0 V20 Q300 28 308 28 H442 Q450 28 450 36 V56"
            stroke="#CBD5E1"
            strokeWidth="1.75"
            strokeDasharray="4 4"
          />
          <motion.path
            d="M300 0 V20 Q300 28 308 28 H442 Q450 28 450 36 V56"
            stroke={`url(#${rightId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="20 80"
            initial={{ strokeDashoffset: 100 }}
            animate={{ strokeDashoffset: active ? 0 : 100 }}
            transition={{ duration: 2.3, delay: 0.45, repeat: Infinity, ease: "linear" }}
          />
        </svg>
      </div>

      {/* Mobile vertical connector */}
      <div className="flex md:hidden justify-center">
        <VerticalAnimatedBeam active={active} />
      </div>
    </div>
  );
}

const STEP_LABELS = ["Trigger Event", "Rule Evaluation", "Channel Routing"];

export function GrowthStack() {
  const [activeWorkflow, setActiveWorkflow] = useState<WorkflowKey>("whatsapp-flow");
  const [activeStep, setActiveStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const canvasRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(canvasRef, { margin: "-80px" });

  const wf = workflows[activeWorkflow];

  useEffect(() => {
    if (!isPlaying || !isInView) return;
    const interval = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 3);
    }, 1800);
    return () => window.clearInterval(interval);
  }, [isPlaying, isInView, activeWorkflow]);

  const handleSelectWorkflow = (key: WorkflowKey) => {
    setActiveWorkflow(key);
    setActiveStep(0);
  };

  return (
    <section
      id="automation"
      className="relative py-24 md:py-32 bg-[#FFFFFF] border-t border-slate-200/80 overflow-hidden"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 text-center">
        <ScrollReveal>
          <GradientBadge
            variant="light"
            icon={<GitBranch className="w-3.5 h-3.5 text-[#DB2777]" />}
            className="mb-4"
          >
            VISUAL WORKFLOW ARCHITECTURE
          </GradientBadge>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#061124] tracking-tight leading-tight mb-4">
            If You Can Map It, <br className="hidden sm:inline" />
            <span className="text-gradient-brand">You Can Automate It.</span>
          </h2>

          <p className="max-w-2xl mx-auto text-slate-600 text-base sm:text-lg leading-relaxed mb-10">
            Every outbound WhatsApp broadcast, Meta social post, and Resend email passes through
            deterministic compliance, verification, and channel routing.
          </p>

          {/* 3 Interactive Workflow Presets */}
          <div className="relative inline-flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 mb-10 shadow-2xs isolate">
            {(Object.keys(workflows) as WorkflowKey[]).map((key) => {
              const item = workflows[key];
              const isActive = activeWorkflow === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectWorkflow(key)}
                  className={`relative flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    isActive ? "text-white" : "text-slate-600 hover:text-[#061124]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="workflow-tab-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-xl bg-[#061124] shadow-sm z-0"
                    />
                  )}
                  <span
                    className={`relative z-10 w-5 h-5 rounded-md flex items-center justify-center p-0.5 shrink-0 transition-colors ${
                      isActive ? "bg-white" : "bg-white/80 border border-slate-200/70"
                    }`}
                  >
                    <img src={item.logo} alt="" className="w-full h-full object-contain" aria-hidden="true" />
                  </span>
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Visual Branching Flowchart Canvas with Animated SVG Beams */}
        <ScrollReveal delay={0.1}>
          <div ref={canvasRef}>
            <SpotlightCard
              spotlightColor="rgba(236, 72, 153, 0.09)"
              borderGlow="rgba(249, 115, 22, 0.30)"
              className="rounded-3xl bg-slate-50/90 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:20px_20px] border border-slate-200/90 p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(6,17,36,0.10)] text-left"
            >
              {/* Canvas Header Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200/80 mb-8 bg-white/85 backdrop-blur-sm -mx-2 px-4 py-3 rounded-2xl">
                <div className="flex items-center gap-3">
                  <img src={wf.logo} alt={wf.label} className="w-6 h-6 object-contain" />
                  <div>
                    <h4 className="font-bold text-sm text-[#061124]">{wf.label} Blueprint</h4>
                    <p className="text-[11px] text-slate-500">
                      Active Stage:{" "}
                      <span className="font-semibold text-[#DB2777]">{STEP_LABELS[activeStep]}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200/70 border border-slate-200 text-[#061124] transition-colors cursor-pointer"
                  >
                    {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                    <span>{isPlaying ? "Pause Flow" : "Play Flow"}</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Zero-Bounce Guard Active
                  </span>
                </div>
              </div>

              {/* Animated Flowchart Nodes */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeWorkflow}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="max-w-4xl mx-auto flex flex-col items-center"
                >
                  {/* Node 1: Trigger */}
                  <motion.div
                    onMouseEnter={() => setActiveStep(0)}
                    animate={{
                      scale: activeStep === 0 ? 1.015 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="w-full max-w-md"
                  >
                    <div className="mb-1.5 flex items-center justify-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                          activeStep === 0
                            ? "bg-[#DB2777] text-white border-[#DB2777]"
                            : "bg-pink-50 text-[#DB2777] border-pink-200"
                        }`}
                      >
                        1. Trigger
                      </span>
                    </div>
                    <SpotlightCard
                      spotlightColor="rgba(236, 72, 153, 0.14)"
                      borderGlow="rgba(249, 115, 22, 0.45)"
                      className={`rounded-2xl bg-white p-4 transition-all duration-300 ${
                        activeStep === 0
                          ? "border-2 border-[#EC4899]/70 shadow-lg shadow-pink-500/10"
                          : "border border-slate-200 shadow-sm"
                      }`}
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-[#061124]">
                          {activeWorkflow === "whatsapp-flow" && <UserPlus className="w-5 h-5 text-emerald-600" />}
                          {activeWorkflow === "social-flow" && <Calendar className="w-5 h-5 text-[#DB2777]" />}
                          {activeWorkflow === "email-flow" && <Zap className="w-5 h-5 text-[#F97316]" />}
                        </div>
                        <div>
                          <h5 className="font-bold text-sm text-[#061124]">{wf.triggerTitle}</h5>
                          <p className="text-xs text-slate-600 mt-0.5">{wf.triggerDesc}</p>
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>

                  {/* Animated Vertical Beam 1 */}
                  <VerticalAnimatedBeam active={isPlaying && isInView} />

                  {/* Node 2: If / Else Condition */}
                  <motion.div
                    onMouseEnter={() => setActiveStep(1)}
                    animate={{
                      scale: activeStep === 1 ? 1.015 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="w-full max-w-lg"
                  >
                    <div className="mb-1.5 flex items-center justify-center">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                          activeStep === 1
                            ? "bg-[#F97316] text-white border-[#F97316]"
                            : "bg-amber-50 text-amber-800 border-amber-200"
                        }`}
                      >
                        2. If / Else Rule Check
                      </span>
                    </div>
                    <SpotlightCard
                      spotlightColor="rgba(249, 115, 22, 0.14)"
                      borderGlow="rgba(236, 72, 153, 0.45)"
                      className={`rounded-2xl bg-white p-4 transition-all duration-300 ${
                        activeStep === 1
                          ? "border-2 border-[#F97316]/75 shadow-lg shadow-orange-500/10"
                          : "border border-slate-200 shadow-sm"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
                        <span className="font-semibold text-slate-500">If</span>
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono font-semibold text-[#061124]">
                          {wf.conditionLeft}
                        </span>
                        <span className="text-slate-500 font-medium">{wf.conditionOp}</span>
                        <span className="px-2.5 py-1 rounded-lg bg-pink-50 border border-pink-200 font-semibold text-[#DB2777]">
                          {wf.conditionRight}
                        </span>
                      </div>
                    </SpotlightCard>
                  </motion.div>

                  {/* Animated Stepped/Curved SVG Split Beams */}
                  <SplitAnimatedBeam active={isPlaying && isInView} />

                  {/* Node 3: True vs Else Branches */}
                  <motion.div
                    onMouseEnter={() => setActiveStep(2)}
                    animate={{
                      scale: activeStep === 2 ? 1.01 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className="w-full max-w-3xl grid grid-cols-1 md:grid-cols-2 gap-4 mt-1 md:mt-0"
                  >
                    {/* True Branch */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                            activeStep === 2
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          True • {wf.trueBranchTag}
                        </span>
                      </div>
                      <SpotlightCard
                        spotlightColor="rgba(16, 185, 129, 0.12)"
                        borderGlow="rgba(16, 185, 129, 0.45)"
                        className={`h-full rounded-2xl bg-white p-4 transition-all duration-300 ${
                          activeStep === 2
                            ? "border-2 border-emerald-500/70 shadow-lg shadow-emerald-500/10"
                            : "border border-emerald-200/80 shadow-sm"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0 text-emerald-700">
                            {activeWorkflow === "whatsapp-flow" && <MessageCircle className="w-4 h-4" />}
                            {activeWorkflow === "social-flow" && <Share2 className="w-4 h-4" />}
                            {activeWorkflow === "email-flow" && <Mail className="w-4 h-4" />}
                          </div>
                          <div>
                            <h6 className="font-bold text-xs sm:text-sm text-[#061124]">{wf.trueTitle}</h6>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{wf.trueDesc}</p>
                          </div>
                        </div>
                      </SpotlightCard>
                    </div>

                    {/* False / Guard Branch */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-center">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors ${
                            activeStep === 2
                              ? "bg-[#061124] text-white border-[#061124]"
                              : "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          Else • {wf.falseBranchTag}
                        </span>
                      </div>
                      <SpotlightCard
                        spotlightColor="rgba(6, 17, 36, 0.08)"
                        borderGlow="rgba(100, 116, 139, 0.35)"
                        className={`h-full rounded-2xl bg-white p-4 transition-all duration-300 ${
                          activeStep === 2
                            ? "border-2 border-slate-400/70 shadow-md"
                            : "border border-slate-200 shadow-sm"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0 text-slate-700">
                            {activeWorkflow === "whatsapp-flow" && <ShieldCheck className="w-4 h-4" />}
                            {activeWorkflow === "social-flow" && <Sparkles className="w-4 h-4" />}
                            {activeWorkflow === "email-flow" && <Ban className="w-4 h-4" />}
                          </div>
                          <div>
                            <h6 className="font-bold text-xs sm:text-sm text-[#061124]">{wf.falseTitle}</h6>
                            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{wf.falseDesc}</p>
                          </div>
                        </div>
                      </SpotlightCard>
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </SpotlightCard>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
