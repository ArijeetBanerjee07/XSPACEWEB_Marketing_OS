"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  BarChart3,
  Mail,
  MessageSquare,
  Share2,
  Users,
  RefreshCw,
  FileText,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

interface AnalyticsPayload {
  email: {
    campaignsCount: number;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    bounced: number;
    unsubscribed: number;
    deliveryRate: number;
    openRate: number;
    clickRate: number;
    recentCampaigns: Array<{
      id: string;
      name: string;
      status: string;
      submittedCount: number;
      deliveredCount: number;
      openedCount: number;
      clickedCount: number;
      bouncedCount: number;
      createdAt: string;
    }>;
  };
  whatsapp: {
    campaignsCount: number;
    activeSenders: number;
    approvedTemplates: number;
    sent: number;
    delivered: number;
    read: number;
    failed: number;
    deliveryRate: number;
    readRate: number;
    recentCampaigns: Array<{
      id: string;
      name: string;
      mode: string;
      status: string;
      sentCount: number;
      deliveredCount: number;
      readCount: number;
      failedCount: number;
      createdAt: string;
    }>;
  };
  social: {
    publishedPosts: number;
    scheduledPosts: number;
    draftPosts: number;
    failedPosts: number;
    totalImpressions: number;
    totalEngagements: number;
    byProvider: Record<
      string,
      { published: number; failed: number; impressions: number; engagements: number; clicks: number }
    >;
  };
  audience: {
    totalContacts: number;
    subscribedEmailCount: number;
    waOptedInCount: number;
    suppressionsCount: number;
    verificationBreakdown: Record<string, number>;
  };
}

export default function AnalyticsPage() {
  const [range, setRange] = useState<"7d" | "30d" | "90d" | "all">("30d");
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async (selectedRange: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/dashboard/analytics?range=${selectedRange}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to fetch analytics");
      }
      setData(json.data);
    } catch (err: any) {
      setError(err.message || "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics(range);
  }, [range, loadAnalytics]);

  const totalOutreach =
    (data?.email.sent || 0) + (data?.whatsapp.sent || 0) + (data?.social.publishedPosts || 0);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Cross-Channel Analytics
            </h1>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Live workspace performance across Email, WhatsApp Cloud API, Meta Social Publishing, and Audience Hygiene.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
            {(
              [
                { id: "7d", label: "7D" },
                { id: "30d", label: "30D" },
                { id: "90d", label: "90D" },
                { id: "all", label: "All Time" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  range === opt.id
                    ? "bg-blue-600 text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadAnalytics(range)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span>Refresh</span>
          </button>

          <Link
            href="/dashboard/reports"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Export Reports</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Channel Activity</span>
            <TrendingUp className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "..." : totalOutreach.toLocaleString()}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Emails + WhatsApp sends + Social posts
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Email Open / Delivery</span>
            <Mail className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "..." : `${data?.email.openRate ?? 0}%`}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {data?.email.deliveryRate ?? 0}% delivered ({data?.email.sent ?? 0} sent)
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>WhatsApp Read Rate</span>
            <MessageSquare className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "..." : `${data?.whatsapp.readRate ?? 0}%`}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {data?.whatsapp.delivered ?? 0} delivered • {data?.whatsapp.read ?? 0} read
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Social Publishing</span>
            <Share2 className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {loading ? "..." : data?.social.publishedPosts ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {data?.social.scheduledPosts ?? 0} scheduled • {data?.social.draftPosts ?? 0} drafts
          </div>
        </div>
      </div>

      {/* Funnels & Verification Hygiene */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Email Funnel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Mail className="h-4 w-4 text-blue-600" />
              Email Delivery Funnel
            </h2>
            <span className="text-[11px] text-slate-500">
              {data?.email.campaignsCount ?? 0} campaigns
            </span>
          </div>

          <div className="space-y-3">
            {[
              { label: "Submitted", value: data?.email.sent ?? 0, max: Math.max(data?.email.sent ?? 1, 1), color: "bg-slate-600" },
              { label: "Delivered", value: data?.email.delivered ?? 0, max: Math.max(data?.email.sent ?? 1, 1), color: "bg-blue-600" },
              { label: "Opened", value: data?.email.opened ?? 0, max: Math.max(data?.email.sent ?? 1, 1), color: "bg-emerald-600" },
              { label: "Clicked", value: data?.email.clicked ?? 0, max: Math.max(data?.email.sent ?? 1, 1), color: "bg-indigo-600" },
              { label: "Bounced", value: data?.email.bounced ?? 0, max: Math.max(data?.email.sent ?? 1, 1), color: "bg-rose-500" },
            ].map((item) => {
              const pct = data?.email.sent ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">{item.label}</span>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* WhatsApp Funnel */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-600" />
              WhatsApp Cloud API Funnel
            </h2>
            <span className="text-[11px] text-slate-500">
              {data?.whatsapp.activeSenders ?? 0} WABA
            </span>
          </div>

          <div className="space-y-3">
            {[
              { label: "Sent", value: data?.whatsapp.sent ?? 0, max: Math.max(data?.whatsapp.sent ?? 1, 1), color: "bg-slate-600" },
              { label: "Delivered", value: data?.whatsapp.delivered ?? 0, max: Math.max(data?.whatsapp.sent ?? 1, 1), color: "bg-emerald-600" },
              { label: "Read", value: data?.whatsapp.read ?? 0, max: Math.max(data?.whatsapp.sent ?? 1, 1), color: "bg-teal-500" },
              { label: "Failed", value: data?.whatsapp.failed ?? 0, max: Math.max(data?.whatsapp.sent ?? 1, 1), color: "bg-rose-500" },
            ].map((item) => {
              const pct = data?.whatsapp.sent ? Math.min(100, Math.round((item.value / item.max) * 100)) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">{item.label}</span>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Approved Templates: {data?.whatsapp.approvedTemplates ?? 0}</span>
            <Link href="/dashboard/whatsapp" className="text-emerald-700 font-semibold hover:underline">
              Open Studio →
            </Link>
          </div>
        </div>

        {/* Audience Hygiene & Consent */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              Audience Hygiene &amp; Consent
            </h2>
            <span className="text-[11px] text-slate-500">
              {data?.audience.totalContacts ?? 0} contacts
            </span>
          </div>

          <div className="space-y-3">
            {[
              { label: "Valid Emails", value: data?.audience.verificationBreakdown.VALID ?? 0, color: "bg-emerald-600" },
              { label: "Risky Emails", value: data?.audience.verificationBreakdown.RISKY ?? 0, color: "bg-amber-500" },
              { label: "Invalid Emails", value: data?.audience.verificationBreakdown.INVALID ?? 0, color: "bg-rose-500" },
              { label: "Unverified", value: data?.audience.verificationBreakdown.UNVERIFIED ?? 0, color: "bg-slate-400" },
            ].map((item) => {
              const total = Math.max(data?.audience.totalContacts ?? 1, 1);
              const pct = data?.audience.totalContacts ? Math.min(100, Math.round((item.value / total) * 100)) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 font-medium">{item.label}</span>
                    <span className="font-semibold text-slate-900">{item.value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600">
            <div>WhatsApp Opt-In: <strong>{data?.audience.waOptedInCount ?? 0}</strong></div>
            <div>Suppressed: <strong>{data?.audience.suppressionsCount ?? 0}</strong></div>
          </div>
        </div>
      </div>

      {/* Recent Campaigns & Social Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Email Campaigns */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Recent Email Campaigns
            </h3>
            <Link href="/dashboard/email-marketing/campaigns" className="text-xs text-blue-600 font-semibold hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {!data?.email.recentCampaigns.length ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No email campaigns recorded in this period.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.email.recentCampaigns.map((c) => (
                <div key={c.id} className="px-5 py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Status: {c.status} • {c.deliveredCount}/{c.submittedCount} delivered
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-600">
                    <div><strong>{c.openedCount}</strong> opens</div>
                    <div><strong>{c.clickedCount}</strong> clicks</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent WhatsApp Broadcasts & Meta Social */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Recent WhatsApp Broadcasts
            </h3>
            <Link href="/dashboard/whatsapp" className="text-xs text-emerald-700 font-semibold hover:underline flex items-center gap-1">
              Open WhatsApp <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {!data?.whatsapp.recentCampaigns.length ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No WhatsApp broadcasts recorded in this period.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.whatsapp.recentCampaigns.map((c) => (
                <div key={c.id} className="px-5 py-3 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900">{c.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {c.mode} • {c.status}
                    </div>
                  </div>
                  <div className="text-right text-[11px] text-slate-600">
                    <div><strong>{c.deliveredCount}/{c.sentCount}</strong> delivered</div>
                    <div><strong>{c.readCount}</strong> read</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Social Provider Breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Users className="h-3.5 w-3.5 text-sky-600" />
            Social Target Distribution
          </h3>
          <Link href="/dashboard/social/posts" className="text-xs text-sky-700 font-semibold hover:underline flex items-center gap-1">
            Open Posts <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {["FACEBOOK", "INSTAGRAM"].map((prov) => {
            const row = data?.social.byProvider[prov] || {
              published: 0,
              failed: 0,
              impressions: 0,
              engagements: 0,
              clicks: 0,
            };
            return (
              <div key={prov} className="rounded-lg border border-slate-200 p-4 space-y-1.5 bg-slate-50/50">
                <div className="text-xs font-bold text-slate-900">{prov}</div>
                <div className="text-xs text-slate-600">
                  Published: <strong>{row.published}</strong> • Failed: <strong>{row.failed}</strong>
                </div>
                <div className="text-[11px] text-slate-500">
                  Impressions: {row.impressions} • Engagements: {row.engagements}
                </div>
              </div>
            );
          })}
          {["LINKEDIN", "TWITTER"].map((prov) => (
            <div key={prov} className="rounded-lg border border-slate-200 p-4 space-y-1.5 bg-slate-50/40 opacity-75">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700">{prov === "TWITTER" ? "X (TWITTER)" : prov}</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  Coming Soon
                </span>
              </div>
              <div className="text-[11px] text-slate-500">Analytics will populate when enabled.</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
