"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import {
  LayoutDashboard,
  Compass,
  MessageSquare,
  Share2,
  Mail,
  BarChart3,
  Users,
  Send,
  ShieldCheck,
  Search,
  RefreshCw,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";

type SidebarModule = "overview" | "leads" | "whatsapp" | "social" | "email" | "analytics";
type RangeKey = "7d" | "30d";
type ChannelKey = "ALL" | "EMAIL" | "WHATSAPP" | "SOCIAL";

const SIDEBAR_ITEMS: Array<{
  id: SidebarModule;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "leads", label: "Lead Finder", icon: Compass },
  { id: "whatsapp", label: "WhatsApp", icon: MessageSquare },
  { id: "social", label: "Social Publish", icon: Share2 },
  { id: "email", label: "Email Hygiene", icon: Mail },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
];

const TREND_7D: Record<ChannelKey, number[]> = {
  ALL: [42, 58, 51, 76, 84, 71, 95],
  EMAIL: [24, 30, 28, 41, 46, 39, 52],
  WHATSAPP: [12, 18, 15, 24, 27, 22, 31],
  SOCIAL: [6, 10, 8, 11, 11, 10, 12],
};

const TREND_30D: Record<ChannelKey, number[]> = {
  ALL: [120, 148, 165, 159, 210, 242, 278],
  EMAIL: [68, 82, 91, 88, 112, 129, 146],
  WHATSAPP: [34, 42, 48, 46, 65, 76, 89],
  SOCIAL: [18, 24, 26, 25, 33, 37, 43],
};

const CAMPAIGNS = [
  {
    id: "1",
    name: "Q4 Verified Launch Sequence",
    channel: "EMAIL" as const,
    logo: "/logos/resend.svg",
    audience: "10,240",
    status: "Sent",
    stat: "42.8% Open",
  },
  {
    id: "2",
    name: "Festive WABA Broadcast",
    channel: "WHATSAPP" as const,
    logo: "/logos/whatsapp.svg",
    audience: "5,760",
    status: "Delivered",
    stat: "98.4% Read",
  },
  {
    id: "3",
    name: "Product Reel & Carousel",
    channel: "SOCIAL" as const,
    logo: "/logos/instagram.svg",
    audience: "8,920",
    status: "Published",
    stat: "6.8% Eng.",
  },
  {
    id: "4",
    name: "Reoon Hygiene Re-Check",
    channel: "EMAIL" as const,
    logo: "/logos/gmail.svg",
    audience: "3,450",
    status: "Verified",
    stat: "0.2% Bounce",
  },
];

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const mx = (p0.x + p1.x) / 2;
    d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function ContainerScroll({
  titleComponent,
  children,
}: {
  titleComponent: React.ReactNode;
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
  });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const scaleDimensions = () => (isMobile ? [0.85, 1] : [1.05, 1]);

  const rotate = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], scaleDimensions());
  const translate = useTransform(scrollYProgress, [0, 1], [0, -70]);

  return (
    <div
      ref={containerRef}
      className="h-[54rem] md:h-[64rem] flex items-center justify-center relative px-3 sm:px-6 md:px-10"
    >
      <div className="py-6 md:py-16 w-full relative" style={{ perspective: "1000px" }}>
        <ScrollHeader translate={translate} titleComponent={titleComponent} />
        <ScrollCard rotate={rotate} scale={scale}>
          {children}
        </ScrollCard>
      </div>
    </div>
  );
}

function ScrollHeader({
  translate,
  titleComponent,
}: {
  translate: MotionValue<number>;
  titleComponent: React.ReactNode;
}) {
  return (
    <motion.div
      style={{ translateY: translate }}
      className="max-w-5xl mx-auto text-center"
    >
      {titleComponent}
    </motion.div>
  );
}

function ScrollCard({
  rotate,
  scale,
  children,
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          "0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026",
      }}
      className="max-w-6xl -mt-6 mx-auto h-[35rem] md:h-[42rem] w-full border-4 border-[#273449] p-2 md:p-4 bg-[#0B172A] rounded-[30px] shadow-2xl"
    >
      <div className="h-full w-full overflow-hidden rounded-2xl bg-[#FAF9FC]">
        {children}
      </div>
    </motion.div>
  );
}

export function DashboardScrollShowcase() {
  const [activeModule, setActiveModule] = useState<SidebarModule>("overview");
  const [range, setRange] = useState<RangeKey>("7d");
  const [channelFilter, setChannelFilter] = useState<ChannelKey>("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [syncing, setSyncing] = useState(false);

  const chartPoints = useMemo(() => {
    const vals = (range === "7d" ? TREND_7D : TREND_30D)[channelFilter];
    const maxVal = Math.max(...vals, 1) * 1.15;
    const W = 460;
    const H = 140;
    const padX = 16;
    const padY = 16;
    const innerW = W - padX * 2;
    const innerH = H - padY * 2;

    const pts = vals.map((v, i) => ({
      x: padX + (i / (vals.length - 1)) * innerW,
      y: padY + innerH - (v / maxVal) * innerH,
      v,
    }));

    const line = buildSmoothPath(pts);
    const area = `${line} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;
    return { W, H, pts, line, area };
  }, [range, channelFilter]);

  const filteredRows = useMemo(() => {
    return CAMPAIGNS.filter((c) => {
      const chMatch = channelFilter === "ALL" || c.channel === channelFilter;
      const qMatch =
        !searchTerm.trim() || c.name.toLowerCase().includes(searchTerm.trim().toLowerCase());
      return chMatch && qMatch;
    });
  }, [channelFilter, searchTerm]);

  const triggerSync = () => {
    setSyncing(true);
    window.setTimeout(() => setSyncing(false), 600);
  };

  return (
    <section
      id="scrolling-dashboard"
      className="relative bg-[#FAF9FC] border-b border-slate-200/80 overflow-hidden"
    >
      <ContainerScroll
        titleComponent={
          <div className="mb-4 sm:mb-8">
            <span className="inline-block text-[11px] font-bold uppercase tracking-[0.18em] text-[#B91C54] mb-2">
              Interactive Command Center
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#061124] tracking-tight leading-tight">
              One calm workspace for{" "}
              <span className="text-gradient-brand">every channel.</span>
            </h2>
            <p className="text-xs sm:text-base text-slate-600 mt-2 max-w-xl mx-auto">
              Click through the live dashboard preview below — filter metrics, inspect channels, or jump straight into any workspace module.
            </p>
          </div>
        }
      >
        {/* Full Interactive Clickable Dashboard Inside Tablet Bezel */}
        <div className="h-full w-full flex bg-[#FAF9FC] text-[#061124] text-left">
          {/* Interactive Rose-Tinted Left Sidebar */}
          <aside className="hidden md:flex w-52 shrink-0 flex-col justify-between bg-white border-r border-slate-200/80 p-4">
            <div>
              <div className="flex items-center gap-2.5 px-2 pb-4 mb-3 border-b border-slate-100">
                <div className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-1 shadow-2xs">
                  <img src="/brand/logo-mark.png" alt="GotYourSocials" className="w-full h-full object-contain" />
                </div>
                <span className="text-xs font-extrabold text-[#061124] tracking-tight">
                  GotYourSocials
                </span>
              </div>

              <div className="space-y-1">
                {SIDEBAR_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveModule(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        active
                          ? "bg-[#FDF2F6] text-[#B91C54] border border-pink-200/80 shadow-2xs"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#061124]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#061124] text-white space-y-2">
              <div className="text-[11px] font-bold">Ready to launch?</div>
              <p className="text-[10px] text-slate-300 leading-relaxed">
                Open your live workspace to connect Meta WABA &amp; Resend.
              </p>
              <Link
                href="/signup"
                className="w-full py-1.5 px-3 rounded-lg bg-gradient-to-r from-[#B91C54] to-[#F97316] text-white text-[10px] font-bold inline-flex items-center justify-center gap-1"
              >
                <span>Open App</span>
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </aside>

          {/* Main Interactive Workspace Canvas */}
          <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
            {/* Top Toolbar */}
            <div className="px-4 sm:px-6 py-3 bg-white border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-bold text-[#061124]">
                  {SIDEBAR_ITEMS.find((i) => i.id === activeModule)?.label}
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  Synced
                </span>
              </div>

              {/* Mobile Module Switcher */}
              <div className="flex md:hidden items-center gap-1 overflow-x-auto">
                {SIDEBAR_ITEMS.slice(0, 4).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveModule(item.id)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                      activeModule === item.id
                        ? "bg-[#B91C54] text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={triggerSync}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF9FC] border border-slate-200 text-[11px] font-semibold text-slate-700 hover:border-[#B91C54]/40 cursor-pointer"
                >
                  <RefreshCw className={`w-3 h-3 ${syncing ? "animate-spin text-[#B91C54]" : ""}`} />
                  <span>Sync</span>
                </button>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#061124] hover:bg-[#0D1E3B] text-white text-[11px] font-bold"
                >
                  <span>Full Workspace</span>
                  <ArrowUpRight className="w-3 h-3 text-[#FB923C]" />
                </Link>
              </div>
            </div>

            {/* Dynamic Clickable Module Content */}
            <div className="p-4 sm:p-5 space-y-4 flex-1">
              {activeModule === "overview" && (
                <>
                  {/* 4 Rose-Coral KPI Cards (Matching Redesigned Dashboard) */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span>Total Contacts</span>
                        <Users className="w-3.5 h-3.5 text-[#B91C54]" />
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-[#061124] mt-1">18,492</div>
                      <div className="text-[10px] text-emerald-600 font-semibold">+14.2% verified</div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span>Campaigns Sent</span>
                        <Send className="w-3.5 h-3.5 text-[#FB923C]" />
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-[#061124] mt-1">142,810</div>
                      <div className="text-[10px] text-[#B91C54] font-semibold">Email + WABA</div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span>Meta Channels</span>
                        <Share2 className="w-3.5 h-3.5 text-[#EC4899]" />
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-[#061124] mt-1">6 Live</div>
                      <div className="text-[10px] text-slate-500 font-medium">FB + IG + WABA</div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span>Reoon Safe Rate</span>
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      </div>
                      <div className="text-lg sm:text-xl font-extrabold text-emerald-700 mt-1">99.4%</div>
                      <div className="text-[10px] text-slate-500 font-medium">0.2% bounce avg.</div>
                    </div>
                  </div>

                  {/* Interactive Trend Chart + Channel Mix */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                    <div className="lg:col-span-8 p-4 rounded-2xl bg-white border border-slate-200/80">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div>
                          <div className="text-xs font-bold text-[#061124]">Outreach Performance Trend</div>
                          <div className="text-[10px] text-slate-500">Click filters to switch metrics live</div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <div className="flex bg-[#FAF9FC] p-0.5 rounded-lg border border-slate-200/80">
                            {(["7d", "30d"] as const).map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => setRange(r)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                                  range === r
                                    ? "bg-[#061124] text-white"
                                    : "text-slate-600 hover:text-[#061124]"
                                }`}
                              >
                                {r.toUpperCase()}
                              </button>
                            ))}
                          </div>
                          <div className="flex bg-[#FAF9FC] p-0.5 rounded-lg border border-slate-200/80">
                            {(["ALL", "EMAIL", "WHATSAPP", "SOCIAL"] as const).map((ch) => (
                              <button
                                key={ch}
                                type="button"
                                onClick={() => setChannelFilter(ch)}
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold cursor-pointer ${
                                  channelFilter === ch
                                    ? "bg-[#B91C54] text-white"
                                    : "text-slate-600 hover:text-[#061124]"
                                }`}
                              >
                                {ch === "ALL" ? "All" : ch.charAt(0) + ch.slice(1).toLowerCase()}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <svg viewBox={`0 0 ${chartPoints.W} ${chartPoints.H}`} className="w-full h-32">
                        <defs>
                          <linearGradient id="dashPreviewArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#B91C54" stopOpacity="0.24" />
                            <stop offset="100%" stopColor="#F97316" stopOpacity="0.01" />
                          </linearGradient>
                        </defs>
                        <path d={chartPoints.area} fill="url(#dashPreviewArea)" />
                        <path d={chartPoints.line} fill="none" stroke="#B91C54" strokeWidth="2.5" strokeLinecap="round" />
                        {chartPoints.pts.map((pt, i) => (
                          <circle
                            key={i}
                            cx={pt.x}
                            cy={pt.y}
                            r="3.5"
                            fill="#FFFFFF"
                            stroke="#B91C54"
                            strokeWidth="2"
                          />
                        ))}
                      </svg>
                    </div>

                    <div className="lg:col-span-4 p-4 rounded-2xl bg-white border border-slate-200/80 flex flex-col justify-between">
                      <div>
                        <div className="text-xs font-bold text-[#061124]">Channel Share</div>
                        <div className="text-[10px] text-slate-500">Multi-tenant delivery mix</div>
                      </div>
                      <div className="space-y-2.5 my-3">
                        {[
                          { label: "Email Campaigns", pct: "54%", color: "bg-[#B91C54]", width: "w-[54%]" },
                          { label: "WhatsApp WABA", pct: "29%", color: "bg-[#FB923C]", width: "w-[29%]" },
                          { label: "FB & Instagram", pct: "17%", color: "bg-[#EC4899]", width: "w-[17%]" },
                        ].map((row) => (
                          <div key={row.label} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                              <span>{row.label}</span>
                              <span>{row.pct}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className={`h-full rounded-full ${row.color} ${row.width}`} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Clickable Campaigns Table with Live Filter */}
                  <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden">
                    <div className="px-4 py-2.5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#061124]">Recent Channel Runs</span>
                      <div className="relative">
                        <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Filter runs..."
                          className="pl-7 pr-3 py-1 rounded-lg bg-[#FAF9FC] border border-slate-200 text-[11px] focus:outline-none focus:border-[#B91C54]"
                        />
                      </div>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {filteredRows.map((row) => (
                        <div
                          key={row.id}
                          className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-[#FAF9FC]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img src={row.logo} alt="" className="w-4 h-4 object-contain shrink-0" />
                            <span className="font-semibold text-[#061124] truncate">{row.name}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="hidden sm:inline text-[11px] text-slate-500">{row.audience}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {row.status}
                            </span>
                            <span className="font-bold text-[#B91C54] text-[11px] w-20 text-right">
                              {row.stat}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeModule === "leads" && (
                <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#061124]">Hybrid Lead Finder Engine</h4>
                      <p className="text-xs text-slate-500">Switch between Google Places (New) &amp; $0 OSM Map + Website Contact Scanner</p>
                    </div>
                    <Link href="/dashboard/lead-finder" className="px-3 py-1.5 rounded-lg bg-[#061124] text-white text-[11px] font-bold">
                      Open Finder
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { name: "Grand Heritage Hotel", area: "Jaipur, IN", match: "Email + Phone Found" },
                      { name: "Royal Courtyard Stay", area: "Udaipur, IN", match: "Website MX Verified" },
                      { name: "Lotus Boutique Inn", area: "Goa, IN", match: "Synced to Contacts" },
                    ].map((pin) => (
                      <div key={pin.name} className="p-3.5 rounded-xl bg-[#FAF9FC] border border-slate-200/80">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#061124]">
                          <MapPin className="w-3.5 h-3.5 text-[#B91C54]" />
                          <span>{pin.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">{pin.area}</div>
                        <div className="mt-2 text-[10px] font-semibold text-emerald-700 bg-emerald-50 inline-block px-2 py-0.5 rounded-full">
                          {pin.match}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeModule === "whatsapp" && (
                <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#061124]">Meta WhatsApp Cloud API</h4>
                      <p className="text-xs text-slate-500">Connected WABA phone numbers, approved templates, and webhook status</p>
                    </div>
                    <Link href="/dashboard/whatsapp" className="px-3 py-1.5 rounded-lg bg-[#061124] text-white text-[11px] font-bold">
                      Open WABA
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-[#FAF9FC] border border-slate-200/80">
                      <div className="text-xs font-bold text-[#061124]">hello_world • Utility</div>
                      <div className="text-[11px] text-emerald-700 font-semibold mt-1">Approved • Ready to broadcast</div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FAF9FC] border border-slate-200/80">
                      <div className="text-xs font-bold text-[#061124]">spring_vip_offer • Marketing</div>
                      <div className="text-[11px] text-emerald-700 font-semibold mt-1">Approved • 98.4% read rate</div>
                    </div>
                  </div>
                </div>
              )}

              {activeModule === "social" && (
                <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#061124]">Meta Social Calendar</h4>
                      <p className="text-xs text-slate-500">Facebook Pages &amp; Instagram Business OAuth publishing with Cloudinary CDN</p>
                    </div>
                    <Link href="/dashboard/social" className="px-3 py-1.5 rounded-lg bg-[#061124] text-white text-[11px] font-bold">
                      Open Planner
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-[#FAF9FC] border border-slate-200/80 flex items-center gap-3">
                      <img src="/logos/facebook.svg" alt="Facebook" className="w-6 h-6" />
                      <div>
                        <div className="text-xs font-bold text-[#061124]">Facebook Page Connected</div>
                        <div className="text-[11px] text-slate-500">Instant + Scheduled publishing live</div>
                      </div>
                    </div>
                    <div className="p-4 rounded-xl bg-[#FAF9FC] border border-slate-200/80 flex items-center gap-3">
                      <img src="/logos/instagram.svg" alt="Instagram" className="w-6 h-6" />
                      <div>
                        <div className="text-xs font-bold text-[#061124]">Instagram Business Connected</div>
                        <div className="text-[11px] text-slate-500">Reels, Feed &amp; Cloudinary asset sync</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {(activeModule === "email" || activeModule === "analytics") && (
                <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-extrabold text-[#061124]">
                        {activeModule === "email"
                          ? "Reoon Hygiene & Resend Campaigns"
                          : "Unified Workspace CSV Analytics"}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {activeModule === "email"
                          ? "Syntax, MX, SMTP, disposable checks + SPF/DKIM domain authentication"
                          : "Export 5 workspace CSV audit reports covering Email, WhatsApp, Social, and Contacts"}
                      </p>
                    </div>
                    <Link
                      href={activeModule === "email" ? "/dashboard/verification" : "/dashboard/analytics"}
                      className="px-3 py-1.5 rounded-lg bg-[#061124] text-white text-[11px] font-bold"
                    >
                      Open Module
                    </Link>
                  </div>
                  <div className="p-4 rounded-xl bg-[#FAF9FC] border border-slate-200/80 text-xs text-slate-600">
                    All sender suppression rules, bounce protection, and cross-channel attribution stay isolated per workspace.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </ContainerScroll>
    </section>
  );
}
