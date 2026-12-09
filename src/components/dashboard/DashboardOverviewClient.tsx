"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  Send,
  Share2,
  Target,
  RefreshCw,
  Megaphone,
  Settings2,
  Zap,
  ArrowRight,
  Search,
  ArrowUpDown,
  PenSquare,
  MessageSquare,
  Compass,
} from "lucide-react";

export interface TrendBucket {
  label: string;
  email: number;
  whatsapp: number;
  social: number;
}

export interface RecentCampaignRow {
  id: string;
  name: string;
  channel: "EMAIL" | "WHATSAPP" | "FACEBOOK" | "INSTAGRAM";
  audience: number;
  status: string;
  dateLabel: string;
  performance: string;
  href: string;
}

export interface DashboardOverviewProps {
  userName: string;
  kpis: {
    contactsCount: number;
    phoneContactsCount: number;
    listsCount: number;
    campaignsSentTotal: number;
    deliveryRatePct: number;
    totalVerified: number;
    waDeliveredTotal: number;
    waAccountsCount: number;
    socialAccountsCount: number;
    verifiedDomainsCount: number;
  };
  trend7d: TrendBucket[];
  trend30d: TrendBucket[];
  channelBreakdown: {
    email: number;
    whatsapp: number;
    social: number;
    others: number;
  };
  recentCampaigns: RecentCampaignRow[];
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const mx = (p0.x + p1.x) / 2;
    d += ` C ${mx} ${p0.y}, ${mx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function ChannelBadge({ channel }: { channel: RecentCampaignRow["channel"] }) {
  if (channel === "WHATSAPP") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
        <img src="/logos/whatsapp.svg" alt="" className="w-4 h-4 object-contain" />
        <span>WhatsApp</span>
      </span>
    );
  }
  if (channel === "INSTAGRAM") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
        <img src="/logos/instagram.svg" alt="" className="w-4 h-4 object-contain" />
        <span>Instagram</span>
      </span>
    );
  }
  if (channel === "FACEBOOK") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
        <img src="/logos/facebook.svg" alt="" className="w-4 h-4 object-contain" />
        <span>Facebook</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
      <img src="/logos/resend.svg" alt="" className="w-4 h-4 object-contain" />
      <span>Email</span>
    </span>
  );
}

function StatusPill({ status }: { status: string }) {
  const s = status.toUpperCase();
  if (s === "SENT" || s === "COMPLETED" || s === "PUBLISHED") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        {s === "PUBLISHED" ? "Published" : "Sent"}
      </span>
    );
  }
  if (s === "SCHEDULED" || s === "QUEUED" || s === "SENDING") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-sky-50 text-sky-700 border border-sky-200/80">
        {s.charAt(0) + s.slice(1).toLowerCase()}
      </span>
    );
  }
  if (s === "FAILED" || s === "CANCELLED") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200/80">
        {s.charAt(0) + s.slice(1).toLowerCase()}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
      {s.charAt(0) + s.slice(1).toLowerCase()}
    </span>
  );
}

export function DashboardOverviewClient({
  userName,
  kpis,
  trend7d,
  trend30d,
  channelBreakdown,
  recentCampaigns,
}: DashboardOverviewProps) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const [channelFilter, setChannelFilter] = useState<"ALL" | "EMAIL" | "WHATSAPP" | "SOCIAL">("ALL");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const [tableSearch, setTableSearch] = useState("");
  const [tableChannel, setTableChannel] = useState<"ALL" | "EMAIL" | "WHATSAPP" | "SOCIAL">("ALL");
  const [sortByAudience, setSortByAudience] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    router.refresh();
    window.setTimeout(() => setRefreshing(false), 600);
  };

  // Build chart data points cleanly from live DB trend series
  const activeSeries = useMemo(() => {
    const raw = range === "7d" ? trend7d : trend30d;
    return raw.map((bucket) => {
      const val =
        channelFilter === "EMAIL"
          ? bucket.email
          : channelFilter === "WHATSAPP"
            ? bucket.whatsapp
            : channelFilter === "SOCIAL"
              ? bucket.social
              : bucket.email + bucket.whatsapp + bucket.social;
      return { label: bucket.label, value: val };
    });
  }, [range, channelFilter, trend7d, trend30d]);

  const maxChartVal = useMemo(() => {
    const peak = Math.max(...activeSeries.map((d) => d.value), 0);
    return peak > 0 ? Math.ceil(peak * 1.25) : 10;
  }, [activeSeries]);

  const chartGeometry = useMemo(() => {
    const W = 680;
    const H = 220;
    const padL = 40;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const pts = activeSeries.map((d, i) => {
      const x =
        activeSeries.length > 1
          ? padL + (i / (activeSeries.length - 1)) * innerW
          : padL + innerW / 2;
      const y = padT + innerH - (d.value / maxChartVal) * innerH;
      return { x, y, ...d };
    });

    const linePath = buildSmoothPath(pts);
    const areaPath =
      pts.length > 1
        ? `${linePath} L ${pts[pts.length - 1].x} ${padT + innerH} L ${pts[0].x} ${padT + innerH} Z`
        : "";

    return { W, H, padL, padR, padT, padB, innerW, innerH, pts, linePath, areaPath };
  }, [activeSeries, maxChartVal]);

  const activePointIdx = useMemo(() => {
    if (hoveredIdx !== null && chartGeometry.pts[hoveredIdx]) return hoveredIdx;
    // Default highlight on the highest or middle point
    let bestIdx = Math.floor(chartGeometry.pts.length / 2);
    let bestVal = -1;
    chartGeometry.pts.forEach((p, idx) => {
      if (p.value >= bestVal) {
        bestVal = p.value;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [hoveredIdx, chartGeometry.pts]);

  // Donut Chart geometry
  const donutSegments = useMemo(() => {
    const total =
      channelBreakdown.email +
      channelBreakdown.whatsapp +
      channelBreakdown.social +
      channelBreakdown.others;

    const items = [
      { label: "Email", value: channelBreakdown.email, color: "#B91C54" },
      { label: "WhatsApp", value: channelBreakdown.whatsapp, color: "#FB923C" },
      { label: "Social", value: channelBreakdown.social, color: "#A855F7" },
      { label: "Verified / Other", value: channelBreakdown.others, color: "#F9A8D4" },
    ];

    const r = 56;
    const c = 2 * Math.PI * r;
    let accumulated = 0;

    return {
      total,
      circumference: c,
      radius: r,
      arcs: items.map((item) => {
        const pct = total > 0 ? item.value / total : 0.25;
        const dash = Math.max(0, pct * c - (total > 0 ? 4 : 0));
        const offset = -accumulated * c;
        accumulated += pct;
        return {
          ...item,
          pctDisplay: total > 0 ? Math.round((item.value / total) * 100) : 0,
          dash,
          offset,
        };
      }),
    };
  }, [channelBreakdown]);

  // Filtered & sorted recent campaigns table
  const filteredCampaigns = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    const list = recentCampaigns.filter((row) => {
      if (tableChannel === "EMAIL" && row.channel !== "EMAIL") return false;
      if (tableChannel === "WHATSAPP" && row.channel !== "WHATSAPP") return false;
      if (
        tableChannel === "SOCIAL" &&
        row.channel !== "FACEBOOK" &&
        row.channel !== "INSTAGRAM"
      ) {
        return false;
      }
      if (q && !row.name.toLowerCase().includes(q) && !row.channel.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    if (sortByAudience) {
      return [...list].sort((a, b) => b.audience - a.audience);
    }
    return list;
  }, [recentCampaigns, tableSearch, tableChannel, sortByAudience]);

  return (
    <div className="p-5 sm:p-7 space-y-6 max-w-7xl mx-auto w-full">
      {/* Top Greeting Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900">
            Welcome Back, {userName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage, automate and grow your marketing from one workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/90 text-xs font-semibold text-slate-700 shadow-2xs transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#B91C54] ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Section: Highlights (4 KPI Cards with Micro-Charts matching reference aesthetic) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-800">Highlights</h2>
          <span className="text-[11px] text-slate-400">Live workspace telemetry</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* KPI 1: Workspace Contacts */}
          <Link
            href="/dashboard/contacts"
            className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-pink-200 transition-all group"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <Users className="w-4 h-4 text-[#B91C54]" />
                <span>Workspace Contacts</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                {kpis.listsCount} lists
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {kpis.contactsCount.toLocaleString()}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {kpis.phoneContactsCount} phone-ready
                </p>
              </div>
              <svg viewBox="0 0 64 28" className="w-16 h-7 shrink-0" aria-hidden>
                {[10, 16, 13, 21, 17, 25, 22].map((h, i) => (
                  <rect
                    key={i}
                    x={i * 9 + 2}
                    y={28 - h}
                    width="5"
                    height={h}
                    rx="2"
                    fill={i >= 5 ? "#B91C54" : "#F472B6"}
                    fillOpacity={0.35 + i * 0.1}
                  />
                ))}
              </svg>
            </div>
          </Link>

          {/* KPI 2: Campaigns Sent */}
          <Link
            href="/dashboard/email-marketing/campaigns"
            className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-orange-200 transition-all group"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <Send className="w-4 h-4 text-[#B91C54]" />
                <span>Campaigns Sent</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                {kpis.waAccountsCount + kpis.socialAccountsCount} active
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {kpis.campaignsSentTotal.toLocaleString()}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Email, WA &amp; Social
                </p>
              </div>
              <svg viewBox="0 0 68 28" className="w-16 h-7 shrink-0" fill="none" aria-hidden>
                <path
                  d="M2 22 C 12 24, 18 11, 28 16 C 38 21, 46 8, 56 12 C 60 13, 63 6, 66 5"
                  stroke="#FB923C"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </Link>

          {/* KPI 3: Delivery Rate */}
          <Link
            href="/dashboard/analytics"
            className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-purple-200 transition-all group"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <Share2 className="w-4 h-4 text-[#B91C54]" />
                <span>Delivery Rate</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                {kpis.verifiedDomainsCount} domain{kpis.verifiedDomainsCount === 1 ? "" : "s"}
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {kpis.deliveryRatePct}%
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Cross-channel health
                </p>
              </div>
              <svg viewBox="0 0 68 28" className="w-16 h-7 shrink-0" fill="none" aria-hidden>
                <path
                  d="M2 20 C 12 21, 20 12, 30 17 C 40 22, 48 13, 66 7"
                  stroke="#A855F7"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </Link>

          {/* KPI 4: Verified & Delivered */}
          <Link
            href="/dashboard/email-verification"
            className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-pink-200 transition-all group"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <Target className="w-4 h-4 text-[#B91C54]" />
                <span>Verified &amp; Delivered</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                Reoon + WABA
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                  {(kpis.totalVerified + kpis.waDeliveredTotal).toLocaleString()}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {kpis.totalVerified} checked • {kpis.waDeliveredTotal} WA
                </p>
              </div>
              <svg viewBox="0 0 64 28" className="w-16 h-7 shrink-0" aria-hidden>
                {[7, 10, 12, 16, 19, 24].map((h, i) => (
                  <rect
                    key={i}
                    x={i * 10 + 4}
                    y={28 - h}
                    width="6"
                    height={h}
                    rx="2"
                    fill={i >= 4 ? "#B91C54" : "#FB7185"}
                    fillOpacity={0.35 + i * 0.12}
                  />
                ))}
              </svg>
            </div>
          </Link>
        </div>
      </div>

      {/* Middle Row: Campaign Performance Area Chart (8 cols) + Channel Overview Donut (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Campaign Performance */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.02)] flex flex-col justify-between">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div className="flex items-start gap-2.5">
              <div className="p-2 rounded-xl bg-[#FDF2F6] text-[#B91C54] mt-0.5">
                <Megaphone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Campaign Performance</h3>
                <p className="text-xs text-slate-500">
                  Your campaign launches and outbound activity trends.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={range}
                onChange={(e) => {
                  setRange(e.target.value as "7d" | "30d");
                  setHoveredIdx(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#B91C54] cursor-pointer"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>

              <select
                value={channelFilter}
                onChange={(e) => {
                  setChannelFilter(e.target.value as typeof channelFilter);
                  setHoveredIdx(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-slate-700 focus:outline-none focus:border-[#B91C54] cursor-pointer"
              >
                <option value="ALL">All Channels</option>
                <option value="EMAIL">Email</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="SOCIAL">Social</option>
              </select>
            </div>
          </div>

          {/* Interactive Rose SVG Area Chart */}
          <div className="relative w-full">
            <svg
              viewBox={`0 0 ${chartGeometry.W} ${chartGeometry.H}`}
              className="w-full h-56 overflow-visible select-none"
            >
              <defs>
                <linearGradient id="gysAreaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B91C54" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#B91C54" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y Labels */}
              {[0, 0.25, 0.5, 0.75, 1].map((t, idx) => {
                const y = chartGeometry.padT + chartGeometry.innerH * (1 - t);
                const val = Math.round(maxChartVal * t);
                return (
                  <g key={idx}>
                    <line
                      x1={chartGeometry.padL}
                      y1={y}
                      x2={chartGeometry.W - chartGeometry.padR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                      strokeDasharray={t === 0 ? undefined : "3 3"}
                    />
                    <text
                      x={chartGeometry.padL - 8}
                      y={y + 3}
                      textAnchor="end"
                      fontSize="10"
                      fill="#94A3B8"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Area Under Curve */}
              {chartGeometry.areaPath && (
                <path d={chartGeometry.areaPath} fill="url(#gysAreaFill)" />
              )}

              {/* Smooth Curve Stroke */}
              {chartGeometry.linePath && (
                <path
                  d={chartGeometry.linePath}
                  fill="none"
                  stroke="#B91C54"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              )}

              {/* Vertical Drop Guide for Active Point */}
              {chartGeometry.pts[activePointIdx] && (
                <line
                  x1={chartGeometry.pts[activePointIdx].x}
                  y1={chartGeometry.pts[activePointIdx].y}
                  x2={chartGeometry.pts[activePointIdx].x}
                  y2={chartGeometry.padT + chartGeometry.innerH}
                  stroke="#CBD5E1"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              )}

              {/* Data Points + Hover Zones */}
              {chartGeometry.pts.map((pt, idx) => {
                const isActive = idx === activePointIdx;
                return (
                  <g key={pt.label}>
                    <text
                      x={pt.x}
                      y={chartGeometry.H - 8}
                      textAnchor="middle"
                      fontSize="10.5"
                      fontWeight={isActive ? "600" : "500"}
                      fill={isActive ? "#0F172A" : "#94A3B8"}
                    >
                      {pt.label}
                    </text>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5.5 : 3.8}
                      fill={isActive ? "#B91C54" : "#FFFFFF"}
                      stroke="#B91C54"
                      strokeWidth={isActive ? 2.5 : 2}
                    />
                    <rect
                      x={pt.x - 28}
                      y={chartGeometry.padT}
                      width="56"
                      height={chartGeometry.innerH}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(idx)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Floating Active Tooltip Pill */}
            {chartGeometry.pts[activePointIdx] && (
              <div
                className="pointer-events-none absolute top-2 bg-white border border-slate-200/90 shadow-md rounded-xl px-3 py-1.5 text-[11px] transition-all duration-150"
                style={{
                  left: `calc(${(chartGeometry.pts[activePointIdx].x / chartGeometry.W) * 100}% )`,
                  transform: "translateX(-50%)",
                }}
              >
                <div className="flex items-center gap-2 font-semibold text-slate-800 whitespace-nowrap">
                  <span>{chartGeometry.pts[activePointIdx].label}</span>
                  <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 text-[10px]">
                    {channelFilter === "ALL" ? "Total" : channelFilter}
                  </span>
                </div>
                <div className="text-slate-500 font-medium whitespace-nowrap">
                  {chartGeometry.pts[activePointIdx].value.toLocaleString()} touchpoint
                  {chartGeometry.pts[activePointIdx].value === 1 ? "" : "s"}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Channel Overview Donut Card */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.02)] flex flex-col justify-between">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="p-2 rounded-xl bg-[#FDF2F6] text-[#B91C54]">
              <Settings2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Channel Overview</h3>
              <p className="text-[11px] text-slate-500">Active records across modules</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-between gap-5 my-auto py-2">
            {/* Donut SVG */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 144 144" className="w-full h-full -rotate-90">
                <circle
                  cx="72"
                  cy="72"
                  r={donutSegments.radius}
                  fill="none"
                  stroke="#F1F5F9"
                  strokeWidth="18"
                />
                {donutSegments.total > 0 &&
                  donutSegments.arcs.map((arc) =>
                    arc.value > 0 ? (
                      <circle
                        key={arc.label}
                        cx="72"
                        cy="72"
                        r={donutSegments.radius}
                        fill="none"
                        stroke={arc.color}
                        strokeWidth="18"
                        strokeLinecap="round"
                        strokeDasharray={`${arc.dash} ${donutSegments.circumference}`}
                        strokeDashoffset={arc.offset}
                      />
                    ) : null
                  )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] text-slate-500 font-medium">Total</span>
                <span className="text-2xl font-bold text-slate-900 leading-tight">
                  {donutSegments.total.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Channel Legend */}
            <div className="space-y-2.5 w-full">
              {donutSegments.arcs.map((arc) => (
                <div key={arc.label} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: arc.color }}
                    />
                    <span className="text-slate-600 truncate">{arc.label}:</span>
                  </div>
                  <span className="font-bold text-slate-900 tabular-nums shrink-0">
                    {arc.pctDisplay}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Campaigns Table (8 cols) + Quick Actions (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent Campaigns */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.02)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-[#FDF2F6] text-[#B91C54]">
                <Send className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Recent Campaigns</h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tableSearch}
                  onChange={(e) => setTableSearch(e.target.value)}
                  placeholder="Search campaigns..."
                  className="pl-8 pr-2.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:border-[#B91C54] focus:outline-none text-xs w-40"
                />
              </div>

              <select
                value={tableChannel}
                onChange={(e) => setTableChannel(e.target.value as typeof tableChannel)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Channels</option>
                <option value="EMAIL">Email</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="SOCIAL">Social</option>
              </select>

              <button
                type="button"
                onClick={() => setSortByAudience((prev) => !prev)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                  sortByAudience
                    ? "bg-[#FDF2F6] border-pink-200 text-[#B91C54]"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <ArrowUpDown className="w-3 h-3" />
                <span>{sortByAudience ? "By Audience" : "Sort"}</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5 pr-3">Campaign Name</th>
                  <th className="py-2.5 px-3">Channel</th>
                  <th className="py-2.5 px-3">Audience</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 pl-3 text-right">Performance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredCampaigns.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      No campaigns match right now. Launch your first{" "}
                      <Link
                        href="/dashboard/email-marketing/campaigns"
                        className="text-[#B91C54] font-semibold hover:underline"
                      >
                        Email Campaign
                      </Link>
                      ,{" "}
                      <Link
                        href="/dashboard/whatsapp"
                        className="text-[#B91C54] font-semibold hover:underline"
                      >
                        WhatsApp Broadcast
                      </Link>
                      , or{" "}
                      <Link
                        href="/dashboard/social/composer"
                        className="text-[#B91C54] font-semibold hover:underline"
                      >
                        Social Post
                      </Link>
                      .
                    </td>
                  </tr>
                ) : (
                  filteredCampaigns.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => router.push(row.href)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-3 pr-3 font-semibold text-slate-800 max-w-[200px] truncate">
                        {row.name}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <ChannelBadge channel={row.channel} />
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-700 tabular-nums">
                        {row.audience > 0 ? row.audience.toLocaleString() : "—"}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusPill status={row.status} />
                      </td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {row.dateLabel}
                      </td>
                      <td className="py-3 pl-3 text-right font-medium text-slate-600 whitespace-nowrap">
                        {row.performance}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.02)] space-y-4">
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-xl bg-[#FDF2F6] text-[#B91C54] mt-0.5">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Quick Actions</h3>
              <p className="text-xs text-slate-500">
                Take quick actions to grow your marketing.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              href="/dashboard/email-marketing/campaigns"
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-[#B91C54] to-[#DB2777] hover:opacity-95 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all"
            >
              <span className="inline-flex items-center gap-2.5">
                <Send className="w-4 h-4" />
                Create Campaign
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              href="/dashboard/social/composer"
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span className="inline-flex items-center gap-2.5">
                <PenSquare className="w-4 h-4 text-slate-600" />
                Compose Post
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href="/dashboard/whatsapp"
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span className="inline-flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-slate-600" />
                WhatsApp Broadcast
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>

            <Link
              href="/dashboard/lead-finder"
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-xs sm:text-sm font-semibold transition-colors"
            >
              <span className="inline-flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-[#B91C54]" />
                Find Leads on Map
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
