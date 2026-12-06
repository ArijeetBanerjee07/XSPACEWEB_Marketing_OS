"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Building2,
  Phone,
  ShieldCheck,
  Globe,
  Play,
} from "lucide-react";

interface EnrichContact {
  id: string;
  name: string | null;
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  phoneNormalized: string | null;
  phoneCountry: string | null;
  company: string | null;
  jobTitle: string | null;
  verificationStatus: string;
  customFields: any;
}

export default function EnrichmentPage() {
  const [filter, setFilter] = useState<"all" | "missing_company" | "unverified">("all");
  const [summary, setSummary] = useState({
    totalContacts: 0,
    missingCompany: 0,
    unverifiedEmails: 0,
    unnormalizedPhones: 0,
    enrichedCount: 0,
  });
  const [contacts, setContacts] = useState<EnrichContact[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [verifyEmail, setVerifyEmail] = useState(false);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadQueue = useCallback(async (activeFilter: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/dashboard/enrichment?filter=${activeFilter}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load enrichment queue");
      }
      setSummary(json.summary);
      setContacts(json.contacts || []);
    } catch (err: any) {
      setNotice({ type: "error", message: err.message || "Failed to load contacts" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQueue(filter);
  }, [filter, loadQueue]);

  const toggleAll = () => {
    if (selectedIds.length === contacts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(contacts.slice(0, 20).map((c) => c.id));
    }
  };

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 20 ? [...prev, id] : prev
    );
  };

  const handleEnrich = async (ids: string[]) => {
    if (ids.length === 0) return;
    setRunning(true);
    setNotice(null);
    try {
      const res = await fetch("/api/dashboard/enrichment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactIds: ids, verifyEmail }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Enrichment failed");
      }
      setNotice({
        type: "success",
        message: `Enriched ${json.processedCount} contact(s) with domain MX/company intelligence${verifyEmail ? " and email verification" : ""}.`,
      });
      setSelectedIds([]);
      await loadQueue(filter);
    } catch (err: any) {
      setNotice({ type: "error", message: err.message || "Enrichment failed" });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-indigo-600" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Contact &amp; Domain Enrichment
            </h1>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Enrich contacts with corporate domain MX &amp; website metadata, E.164 phone country codes, parsed names, and optional Reoon email verification.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadQueue(filter)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-indigo-600" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            disabled={running || selectedIds.length === 0}
            onClick={() => handleEnrich(selectedIds)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            <span>
              {running
                ? "Enriching..."
                : `Enrich Selected (${selectedIds.length})`}
            </span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Total Contacts</div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">{summary.totalContacts}</div>
          <div className="mt-1 text-[11px] text-slate-500">{summary.enrichedCount} enriched in view</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium flex items-center justify-between">
            <span>Missing Company</span>
            <Building2 className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">{summary.missingCompany}</div>
          <div className="mt-1 text-[11px] text-slate-500">Auto-inferred on corporate domains</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium flex items-center justify-between">
            <span>Unverified Emails</span>
            <ShieldCheck className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">{summary.unverifiedEmails}</div>
          <div className="mt-1 text-[11px] text-slate-500">Eligible for Reoon check</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs text-slate-500 font-medium flex items-center justify-between">
            <span>Unnormalized Phones</span>
            <Phone className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 text-2xl font-bold text-slate-900">{summary.unnormalizedPhones}</div>
          <div className="mt-1 text-[11px] text-slate-500">E.164 &amp; country detection</div>
        </div>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2 ${
            notice.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          )}
          <span>{notice.message}</span>
        </div>
      )}

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All Contacts" },
              { id: "missing_company", label: "Missing Company" },
              { id: "unverified", label: "Unverified Email" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                filter === f.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-700 font-medium cursor-pointer">
          <input
            type="checkbox"
            checked={verifyEmail}
            onChange={(e) => setVerifyEmail(e.target.checked)}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>Also verify email with Reoon (uses 1 verification credit per contact)</span>
        </label>
      </div>

      {/* Contact Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">
            Loading contacts for enrichment...
          </div>
        ) : contacts.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <div className="text-sm font-semibold text-slate-800">No contacts match this filter</div>
            <p className="text-xs text-slate-500">
              Add or import contacts first, then run domain &amp; hygiene enrichment here.
            </p>
            <Link
              href="/dashboard/contacts"
              className="inline-block mt-2 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
            >
              Open Contacts
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={selectedIds.length > 0 && selectedIds.length === Math.min(contacts.length, 20)}
                      onChange={toggleAll}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                  </th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Company &amp; Domain</th>
                  <th className="px-4 py-3">Phone / Country</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {contacts.map((c) => {
                  const enrich = (c.customFields as any)?.enrichment;
                  const domain = (c.email.split("@")[1] || "").toLowerCase();
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(c.id)}
                          onChange={() => toggleOne(c.id)}
                          className="rounded border-slate-300 text-indigo-600"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/dashboard/contacts/${c.id}`}
                          className="font-semibold text-slate-900 hover:text-blue-600"
                        >
                          {c.name || `${c.firstName || ""} ${c.lastName || ""}`.trim() || c.email}
                        </Link>
                        <div className="text-[11px] text-slate-500 font-mono">{c.email}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{c.company || "—"}</div>
                        <div className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Globe className="h-3 w-3 text-slate-400" />
                          <span>{domain}</span>
                          {enrich?.hasMx && (
                            <span className="text-emerald-600 font-semibold">• MX OK</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-slate-700">
                          {c.phoneNormalized || c.phone || "—"}
                        </div>
                        {c.phoneCountry && (
                          <div className="text-[10px] text-slate-500">Country: {c.phoneCountry}</div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                            c.verificationStatus === "VALID"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : c.verificationStatus === "INVALID"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : c.verificationStatus === "RISKY"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {c.verificationStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={running}
                          onClick={() => handleEnrich([c.id])}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-semibold border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer disabled:opacity-50"
                        >
                          {enrich?.enrichedAt ? "Re-enrich" : "Enrich"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
