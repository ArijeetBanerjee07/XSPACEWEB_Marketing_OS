"use client";

import { useEffect, useState, useCallback } from "react";
import {
  FileText,
  Download,
  RefreshCw,
  Users,
  Mail,
  MessageSquare,
  Share2,
  ShieldAlert,
} from "lucide-react";

type ReportType =
  | "contacts_consent"
  | "email_campaigns"
  | "whatsapp_campaigns"
  | "social_posts"
  | "suppression";

const REPORT_CATALOG: Array<{
  id: ReportType;
  label: string;
  desc: string;
  icon: any;
}> = [
  {
    id: "contacts_consent",
    label: "Contacts & Channel Consent",
    desc: "Audience directory with email verification, WhatsApp opt-in, and tags.",
    icon: Users,
  },
  {
    id: "email_campaigns",
    label: "Email Campaigns Delivery",
    desc: "Sent, delivered, opened, clicked, bounced, and unsubscribe metrics.",
    icon: Mail,
  },
  {
    id: "whatsapp_campaigns",
    label: "WhatsApp Cloud API Broadcasts",
    desc: "Broadcast delivery funnel, read receipts, and failed count summary.",
    icon: MessageSquare,
  },
  {
    id: "social_posts",
    label: "Social Publishing Log",
    desc: "Facebook & Instagram post history, target statuses, and timestamps.",
    icon: Share2,
  },
  {
    id: "suppression",
    label: "Suppression & Compliance Audit",
    desc: "Active and historical opt-outs, bounces, complaints, and reasons.",
    icon: ShieldAlert,
  },
];

export default function ReportsPage() {
  const [selectedType, setSelectedType] = useState<ReportType>("contacts_consent");
  const [title, setTitle] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Array<Array<string | number>>>([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPreview = useCallback(async (type: ReportType) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/dashboard/reports?type=${type}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load report");
      }
      setTitle(json.title || "");
      setHeaders(json.headers || []);
      setRows(json.rows || []);
      setTotalAvailable(json.totalAvailable || 0);
    } catch (err: any) {
      setError(err.message || "Failed to load report preview");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPreview(selectedType);
  }, [selectedType, fetchPreview]);

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Reports &amp; CSV Exports
            </h1>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Preview live workspace tables and download compliance or delivery CSV reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchPreview(selectedType)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            <span>Refresh</span>
          </button>

          <a
            href={`/api/dashboard/reports?type=${selectedType}&format=csv`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Full CSV</span>
          </a>
        </div>
      </div>

      {/* Report Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {REPORT_CATALOG.map((rep) => {
          const Icon = rep.icon;
          const active = selectedType === rep.id;
          return (
            <button
              key={rep.id}
              type="button"
              onClick={() => setSelectedType(rep.id)}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                active
                  ? "border-blue-500 bg-blue-50/70 shadow-xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-blue-600" : "text-slate-500"}`} />
                <span className="text-xs font-semibold text-slate-900 truncate">{rep.label}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">{rep.desc}</p>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Preview Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">{title || "Report Preview"}</h2>
            <p className="text-[11px] text-slate-500">
              Showing up to {rows.length} of {totalAvailable} total workspace records (full dataset included in CSV download).
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {totalAvailable} rows
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Generating report preview from PostgreSQL...
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No records found for this report yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/60">
                  {headers.map((h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/60">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-4 py-2.5 max-w-[260px] truncate whitespace-nowrap">
                        {String(cell ?? "") || "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
