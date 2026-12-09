"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";

const LeadMapViewer = dynamic(
  () => import("@/components/lead-finder/LeadMapViewer"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[380px] sm:h-[440px] flex items-center justify-center bg-slate-100 text-xs text-slate-500">
        Loading interactive map...
      </div>
    ),
  }
);
import {
  Search,
  MapPin,
  Globe,
  Phone,
  Mail,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  UserPlus,
  Building2,
  Compass,
  Sparkles,
  Check,
  Ban,
} from "lucide-react";

interface DiscoveredMapLead {
  id: string;
  name: string;
  category: string;
  address: string;
  city: string | null;
  countryCode: string | null;
  lat: number;
  lon: number;
  phone: string | null;
  phoneNormalized: string | null;
  email: string | null;
  website: string | null;
  googleMapsUri?: string | null;
  source: "GOOGLE_PLACES" | "OPENSTREETMAP" | "PHOTON" | "SERPER_MAPS";
  alreadyInContacts: boolean;
  existingContactId: string | null;
  suppressed: boolean;
  verificationStatus: string | null;
}

interface ScannedEmailItem {
  email: string;
  normalizedEmail: string;
  sourcePage: string;
  alreadyInContacts: boolean;
  existingContactId: string | null;
  suppressed: boolean;
  existingVerificationStatus: string | null;
}

interface WebsiteScanResult {
  domain: string;
  url: string;
  mxValid: boolean;
  mxPrimary: string | null;
  companyName: string | null;
  description: string | null;
  emails: ScannedEmailItem[];
  phones: Array<{ raw: string; e164: string | null; country: string | null }>;
  socials: {
    facebook: string | null;
    instagram: string | null;
    linkedin: string | null;
  };
  pagesScanned: string[];
}

interface ContactListOption {
  id: string;
  name: string;
}

interface ImportCandidate {
  key: string;
  email: string;
  name: string | null;
  company: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  category: string | null;
  city: string | null;
  source: string;
  verificationStatus: "UNVERIFIED" | "VALID" | "INVALID" | "RISKY" | "UNKNOWN";
}

const QUICK_SEARCH_PRESETS = [
  { query: "hotel", location: "Mumbai", label: "Hotels in Mumbai" },
  { query: "clinic", location: "Bengaluru", label: "Clinics in Bengaluru" },
  { query: "restaurant", location: "New Delhi", label: "Restaurants in New Delhi" },
  { query: "cafe", location: "London", label: "Cafes in London" },
  { query: "software", location: "Dubai", label: "Tech & Software in Dubai" },
];

function VerificationBadge({ status }: { status: string | null }) {
  if (!status || status === "UNVERIFIED") {
    return (
      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
        Unverified
      </span>
    );
  }
  if (status === "VALID") {
    return (
      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        Reoon Valid
      </span>
    );
  }
  if (status === "INVALID") {
    return (
      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        Invalid
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
      {status}
    </span>
  );
}

export default function LeadFinderPage() {
  const [activeTab, setActiveTab] = useState<"map" | "website">("map");

  // Map search state
  const [query, setQuery] = useState("hotel");
  const [location, setLocation] = useState("Mumbai");
  const [mapProvider, setMapProvider] = useState<"auto" | "google" | "osm">("auto");
  const [searchingMap, setSearchingMap] = useState(false);
  const [mapEngineLabel, setMapEngineLabel] = useState("$0 Free (OpenStreetMap + Photon)");
  const [mapCenter, setMapCenter] = useState<{ lat: number; lon: number; label: string }>({
    lat: 19.076,
    lon: 72.8777,
    label: "Mumbai, India",
  });
  const [mapLeads, setMapLeads] = useState<DiscoveredMapLead[]>([]);
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [mapViewMode, setMapViewMode] = useState<"google" | "pointers">("google");
  const [focusSingleGooglePin, setFocusSingleGooglePin] = useState(false);
  const [lastSearchedQuery, setLastSearchedQuery] = useState("hotel in Mumbai");
  const [scanningLeadId, setScanningLeadId] = useState<string | null>(null);

  // Direct Website Scanner state
  const [domainInput, setDomainInput] = useState("");
  const [scanningDomain, setScanningDomain] = useState(false);
  const [websiteScan, setWebsiteScan] = useState<WebsiteScanResult | null>(null);

  // Shared verification, selection & import state
  const [verifyingKey, setVerifyingKey] = useState<string | null>(null);
  const [selectedImportKeys, setSelectedImportKeys] = useState<Record<string, ImportCandidate>>({});
  const [lists, setLists] = useState<ContactListOption[]>([]);
  const [targetListId, setTargetListId] = useState("");
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/lists")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.lists)) {
          setLists(data.lists);
        }
      })
      .catch(() => {});

    fetch("/api/dashboard/lead-finder/search")
      .then((res) => res.json())
      .then((data) => {
        if (data?.success && data.googlePlacesConfigured) {
          setMapEngineLabel("Google Places API (New)");
        }
      })
      .catch(() => {});
  }, []);

  const selectedPin = useMemo(
    () => mapLeads.find((l) => l.id === selectedPinId) || mapLeads[0] || null,
    [mapLeads, selectedPinId]
  );

  const googleEmbedUrl = useMemo(() => {
    if (focusSingleGooglePin && selectedPin) {
      const q = encodeURIComponent(`${selectedPin.name}, ${selectedPin.address}`);
      return `https://maps.google.com/maps?q=${q}&ll=${selectedPin.lat},${selectedPin.lon}&z=16&output=embed`;
    }
    const q = encodeURIComponent(lastSearchedQuery || `${query} ${location}`.trim() || "Mumbai");
    return `https://maps.google.com/maps?q=${q}&z=12&output=embed`;
  }, [focusSingleGooglePin, selectedPin, lastSearchedQuery, query, location]);

  const googleMapsExternalUrl = useMemo(() => {
    if (focusSingleGooglePin && selectedPin) {
      return (
        selectedPin.googleMapsUri ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${selectedPin.name} ${selectedPin.address}`
        )}`
      );
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      lastSearchedQuery || `${query} ${location}`.trim()
    )}`;
  }, [focusSingleGooglePin, selectedPin, lastSearchedQuery, query, location]);

  const handleMapSearch = async (customQuery?: string, customLocation?: string) => {
    const q = (customQuery ?? query).trim();
    const loc = (customLocation ?? location).trim();
    if (!q) {
      setNotice({ type: "error", message: "Enter a category or business keyword to search." });
      return;
    }

    setSearchingMap(true);
    setNotice(null);
    try {
      const res = await fetch("/api/dashboard/lead-finder/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          location: loc,
          limit: 20,
          provider: mapProvider,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Map search failed");
      }
      setMapEngineLabel(json.costLabel || "$0 Free (OpenStreetMap + Photon)");
      if (json.center) setMapCenter(json.center);
      const rows: DiscoveredMapLead[] = json.results || [];
      setMapLeads(rows);
      setSelectedPinId(rows[0]?.id || null);
      setFocusSingleGooglePin(false);
      setLastSearchedQuery(loc ? `${q} in ${loc}` : q);
      if (rows.length === 0) {
        setNotice({
          type: "error",
          message: `No public OpenStreetMap businesses matched "${q}" in "${loc || "Global"}". Try broader terms like "hotel", "clinic", "cafe", or "restaurant".`,
        });
      }
    } catch (err: any) {
      setNotice({ type: "error", message: err.message || "Failed to search OpenStreetMap" });
    } finally {
      setSearchingMap(false);
    }
  };

  // Scan a business website discovered inside Map Search to uncover public emails
  const handleScanMapLeadWebsite = async (lead: DiscoveredMapLead) => {
    if (!lead.website) return;
    setScanningLeadId(lead.id);
    setNotice(null);
    try {
      const res = await fetch("/api/dashboard/lead-finder/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainOrUrl: lead.website }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Website scan failed");
      }

      const firstEmail: ScannedEmailItem | undefined = json.emails?.[0];
      const firstPhone = json.phones?.[0];

      setMapLeads((prev) =>
        prev.map((row) =>
          row.id === lead.id
            ? {
                ...row,
                email: row.email || firstEmail?.email || null,
                phone: row.phone || firstPhone?.raw || null,
                phoneNormalized: row.phoneNormalized || firstPhone?.e164 || null,
                alreadyInContacts: row.alreadyInContacts || Boolean(firstEmail?.alreadyInContacts),
                suppressed: row.suppressed || Boolean(firstEmail?.suppressed),
                verificationStatus:
                  row.verificationStatus || firstEmail?.existingVerificationStatus || null,
              }
            : row
        )
      );

      if (firstEmail) {
        setNotice({
          type: "success",
          message: `Found ${json.emails.length} public email(s) on ${json.domain} (added ${firstEmail.email} to ${lead.name}).`,
        });
      } else {
        setNotice({
          type: "error",
          message: `Scanned ${json.pagesScanned?.length || 1} page(s) on ${json.domain}, but no public email address was listed.`,
        });
      }
    } catch (err: any) {
      setNotice({ type: "error", message: err.message || "Website scan failed" });
    } finally {
      setScanningLeadId(null);
    }
  };

  const handleDirectWebsiteScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainInput.trim()) return;
    setScanningDomain(true);
    setNotice(null);
    try {
      const res = await fetch("/api/dashboard/lead-finder/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainOrUrl: domainInput.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Website scan failed");
      }
      setWebsiteScan(json);
    } catch (err: any) {
      setNotice({ type: "error", message: err.message || "Failed to scan website" });
    } finally {
      setScanningDomain(false);
    }
  };

  const handleVerifyEmail = async (email: string, keyPrefix: string, mapLeadId?: string) => {
    const verifyKey = `${keyPrefix}:${email}`;
    setVerifyingKey(verifyKey);
    setNotice(null);
    try {
      const res = await fetch("/api/dashboard/lead-finder/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, mode: "POWER" }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Reoon verification failed");
      }

      const status = json.verification?.status || "UNKNOWN";
      if (mapLeadId) {
        setMapLeads((prev) =>
          prev.map((row) => (row.id === mapLeadId ? { ...row, verificationStatus: status } : row))
        );
      }
      if (websiteScan) {
        setWebsiteScan((prev) =>
          prev
            ? {
                ...prev,
                emails: prev.emails.map((em) =>
                  em.normalizedEmail === email.toLowerCase()
                    ? { ...em, existingVerificationStatus: status }
                    : em
                ),
              }
            : null
        );
      }

      setSelectedImportKeys((prev) => {
        const existing = prev[verifyKey];
        if (!existing) return prev;
        return {
          ...prev,
          [verifyKey]: { ...existing, verificationStatus: status },
        };
      });

      setNotice({
        type: "success",
        message: `Reoon check for ${email}: ${status}${
          json.verification?.reason ? ` — ${json.verification.reason}` : ""
        }`,
      });
    } catch (err: any) {
      setNotice({ type: "error", message: err.message || "Verification failed" });
    } finally {
      setVerifyingKey(null);
    }
  };

  const toggleCandidate = (candidate: ImportCandidate) => {
    setSelectedImportKeys((prev) => {
      const next = { ...prev };
      if (next[candidate.key]) {
        delete next[candidate.key];
      } else {
        next[candidate.key] = candidate;
      }
      return next;
    });
  };

  const selectedCount = Object.keys(selectedImportKeys).length;

  const handleImportSelected = async () => {
    const leads = Object.values(selectedImportKeys);
    if (leads.length === 0) return;
    setImporting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/dashboard/lead-finder/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listId: targetListId || null,
          leads,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to import leads");
      }

      setNotice({
        type: "success",
        message: `Saved ${json.createdCount} new lead(s) to Contacts (consent: PENDING), skipped ${json.skippedCount} duplicate(s).`,
      });

      // Mark imported emails as already in contacts in current view
      const importedSet = new Set(leads.map((l) => l.email.toLowerCase()));
      setMapLeads((prev) =>
        prev.map((row) =>
          row.email && importedSet.has(row.email.toLowerCase())
            ? { ...row, alreadyInContacts: true }
            : row
        )
      );
      if (websiteScan) {
        setWebsiteScan((prev) =>
          prev
            ? {
                ...prev,
                emails: prev.emails.map((em) =>
                  importedSet.has(em.normalizedEmail)
                    ? { ...em, alreadyInContacts: true }
                    : em
                ),
              }
            : null
        );
      }
      setSelectedImportKeys({});
    } catch (err: any) {
      setNotice({ type: "error", message: err.message || "Import failed" });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#DB2777] to-[#F97316] flex items-center justify-center text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#061124]">
              Lead Finder
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {mapEngineLabel}
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-1.5">
            Discover public businesses on the free OpenStreetMap, scan company websites for emails,
            verify deliverability with Reoon, and import safely into Contacts.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/dashboard/contacts"
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#061124] transition-colors"
          >
            View Contacts
          </Link>
          <Link
            href="/dashboard/enrichment"
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#061124] transition-colors inline-flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#DB2777]" />
            Enrichment
          </Link>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("map")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "map"
              ? "bg-[#061124] text-white shadow-sm"
              : "text-slate-600 hover:text-[#061124]"
          }`}
        >
          <MapPin className="w-4 h-4 text-[#EC4899]" />
          <span>$0 Map Business Search</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("website")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "website"
              ? "bg-[#061124] text-white shadow-sm"
              : "text-slate-600 hover:text-[#061124]"
          }`}
        >
          <Globe className="w-4 h-4 text-[#F97316]" />
          <span>Website / Domain Contact Scanner</span>
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs sm:text-sm ${
            notice.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {notice.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          )}
          <span>{notice.message}</span>
        </div>
      )}

      {/* TAB 1: $0 MAP BUSINESS SEARCH */}
      {activeTab === "map" && (
        <div className="space-y-6">
          {/* Search Controls Card */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mr-1">
                  Map Source:
                </span>
                {(
                  [
                    { id: "auto", label: "Auto (Best Available)" },
                    { id: "google", label: "Google Places (New)" },
                    { id: "osm", label: "$0 OpenStreetMap" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMapProvider(opt.id)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      mapProvider === opt.id
                        ? "bg-[#061124] text-white border-[#061124]"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleMapSearch();
              }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3"
            >
              <div className="md:col-span-5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Business Category or Keyword
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. hotel, clinic, restaurant, software, cafe"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-[#EC4899] focus:outline-none text-sm text-[#061124]"
                  />
                </div>
              </div>

              <div className="md:col-span-5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  City or Region
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Mumbai, Bengaluru, London, Dubai"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-[#EC4899] focus:outline-none text-sm text-[#061124]"
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  type="submit"
                  disabled={searchingMap}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#061124] hover:bg-[#0D1E3C] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {searchingMap ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Searching</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 text-[#FB923C]" />
                      <span>Find Leads</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] font-medium text-slate-500">Quick Search:</span>
              {QUICK_SEARCH_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setQuery(preset.query);
                    setLocation(preset.location);
                    handleMapSearch(preset.query, preset.location);
                  }}
                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 hover:bg-pink-50 hover:text-[#DB2777] border border-slate-200 hover:border-pink-200 text-slate-700 transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Split Workspace: Discovered Businesses List + Interactive $0 OpenStreetMap */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Results List */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold text-[#061124]">
                  Discovered Businesses ({mapLeads.length})
                </h2>
                <span className="text-xs text-slate-500">
                  Cold imports save with <strong className="text-[#061124]">PENDING</strong> consent
                </span>
              </div>

              {mapLeads.length === 0 ? (
                <div className="rounded-2xl bg-white border border-dashed border-slate-300 p-10 text-center space-y-2">
                  <MapPin className="w-8 h-8 text-slate-300 mx-auto" />
                  <p className="text-sm font-semibold text-[#061124]">
                    Search any city and category on OpenStreetMap
                  </p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Use the search bar or click a Quick Search pill above. Click any result to focus
                    its pin on the live $0 map, scan its website for emails, or verify addresses via Reoon.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {mapLeads.map((lead, idx) => {
                    const isFocused = selectedPin?.id === lead.id;
                    const candidateKey = `map:${lead.id}`;
                    const isChecked = Boolean(selectedImportKeys[candidateKey]);
                    const isVerifying = verifyingKey === `${candidateKey}:${lead.email}`;
                    const isScanning = scanningLeadId === lead.id;

                    return (
                      <div
                        key={lead.id}
                        onClick={() => {
                          setSelectedPinId(lead.id);
                          setFocusSingleGooglePin(true);
                        }}
                        className={`rounded-2xl bg-white p-4 border transition-all cursor-pointer ${
                          isFocused
                            ? "border-[#EC4899]/70 shadow-md ring-2 ring-[#EC4899]/10"
                            : "border-slate-200 hover:border-slate-300 shadow-2xs"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <span
                              className={`mt-0.5 w-6 h-6 rounded-full text-[11px] font-bold text-white flex items-center justify-center shrink-0 shadow-xs ${
                                isFocused
                                  ? "bg-gradient-to-br from-[#DB2777] to-[#F97316]"
                                  : lead.email
                                    ? "bg-emerald-600"
                                    : "bg-[#061124]"
                              }`}
                              title={`Map Pointer #${idx + 1}`}
                            >
                              {idx + 1}
                            </span>

                            {lead.email && !lead.alreadyInContacts && !lead.suppressed ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleCandidate({
                                    key: candidateKey,
                                    email: lead.email!,
                                    name: lead.name,
                                    company: lead.name,
                                    phone: lead.phoneNormalized || lead.phone,
                                    website: lead.website,
                                    address: lead.address,
                                    category: lead.category,
                                    city: lead.city,
                                    source: lead.source,
                                    verificationStatus:
                                      (lead.verificationStatus as ImportCandidate["verificationStatus"]) ||
                                      "UNVERIFIED",
                                  });
                                }}
                                className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  isChecked
                                    ? "bg-[#DB2777] border-[#DB2777] text-white"
                                    : "border-slate-300 bg-white hover:border-[#DB2777]"
                                }`}
                                aria-label={`Select ${lead.name}`}
                              >
                                {isChecked && <Check className="w-3.5 h-3.5" />}
                              </button>
                            ) : null}

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-bold text-sm text-[#061124] truncate">
                                  {lead.name}
                                </h3>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                                  {lead.category}
                                </span>
                                {lead.alreadyInContacts && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                    Already in Contacts
                                  </span>
                                )}
                                {lead.suppressed && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200 inline-flex items-center gap-1">
                                    <Ban className="w-3 h-3" /> Suppressed
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                                {lead.address}
                              </p>
                            </div>
                          </div>

                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            {lead.source === "GOOGLE_PLACES"
                              ? "Google"
                              : lead.source === "OPENSTREETMAP"
                                ? "OSM"
                                : "Photon"}
                          </span>
                        </div>

                        {/* Contact Metadata & Actions Row */}
                        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            {lead.phone && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 font-mono text-[11px]">
                                <Phone className="w-3 h-3 text-emerald-600" />
                                {lead.phoneNormalized || lead.phone}
                              </span>
                            )}

                            {lead.email && (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-50/70 border border-pink-200/80 text-[#061124] font-mono text-[11px]">
                                <Mail className="w-3 h-3 text-[#DB2777]" />
                                {lead.email}
                                <VerificationBadge status={lead.verificationStatus} />
                              </span>
                            )}

                            {lead.website && (
                              <a
                                href={lead.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-medium"
                              >
                                <Globe className="w-3 h-3 text-[#F97316]" />
                                <span className="max-w-[140px] truncate">
                                  {lead.website.replace(/^https?:\/\/(www\.)?/i, "")}
                                </span>
                                <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
                              </a>
                            )}
                            {lead.googleMapsUri && (
                              <a
                                href={lead.googleMapsUri}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#061124] text-[11px] font-medium"
                              >
                                <MapPin className="w-3 h-3 text-[#DB2777]" />
                                <span>Google Maps</span>
                                <ExternalLink className="w-2.5 h-2.5 text-slate-400" />
                              </a>
                            )}
                          </div>

                          <div
                            className="flex flex-wrap items-center gap-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {lead.website && !lead.email && (
                              <button
                                type="button"
                                disabled={isScanning}
                                onClick={() => handleScanMapLeadWebsite(lead)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#061124] hover:bg-[#0D1E3C] text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                              >
                                {isScanning ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Globe className="w-3 h-3 text-[#FB923C]" />
                                )}
                                <span>{isScanning ? "Scanning..." : "Scan Website"}</span>
                              </button>
                            )}

                            {lead.email && (
                              <button
                                type="button"
                                disabled={isVerifying}
                                onClick={() =>
                                  handleVerifyEmail(lead.email!, candidateKey, lead.id)
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-semibold text-[#061124] cursor-pointer disabled:opacity-50"
                              >
                                {isVerifying ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <ShieldCheck className="w-3 h-3 text-[#DB2777]" />
                                )}
                                <span>Verify (Reoon)</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: Google Maps Preview + Numbered Multi-Pin Switch */}
            <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-3">
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-[#DB2777] shrink-0" />
                    <span className="text-xs font-bold text-[#061124] truncate">
                      {focusSingleGooglePin && selectedPin ? selectedPin.name : lastSearchedQuery}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setMapViewMode("google")}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                          mapViewMode === "google"
                            ? "bg-[#061124] text-white"
                            : "text-slate-600 hover:text-[#061124]"
                        }`}
                      >
                        Google Map
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapViewMode("pointers")}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold transition-colors cursor-pointer ${
                          mapViewMode === "pointers"
                            ? "bg-[#061124] text-white"
                            : "text-slate-600 hover:text-[#061124]"
                        }`}
                      >
                        All Pointers ({mapLeads.length})
                      </button>
                    </div>

                    {mapViewMode === "google" && focusSingleGooglePin && mapLeads.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFocusSingleGooglePin(false)}
                        className="px-2 py-0.5 rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-[10px] font-semibold text-[#061124] cursor-pointer"
                      >
                        All Pins
                      </button>
                    )}

                    <a
                      href={googleMapsExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DB2777] hover:underline ml-1"
                    >
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>

                {mapViewMode === "google" ? (
                  <div className="relative h-[380px] sm:h-[440px] w-full bg-slate-100">
                    <iframe
                      title="Google Maps Lead Preview"
                      src={googleEmbedUrl}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                ) : (
                  <>
                    <div className="relative w-full bg-slate-100">
                      <LeadMapViewer
                        leads={mapLeads}
                        center={mapCenter}
                        selectedPinId={selectedPin?.id || null}
                        onSelectPin={(id) => {
                          setSelectedPinId(id);
                          setFocusSingleGooglePin(true);
                        }}
                      />
                    </div>
                    <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
                      <span className="font-semibold text-[#061124]">
                        {mapLeads.length > 0
                          ? `${mapLeads.length} pointer${mapLeads.length > 1 ? "s" : ""} plotted on map`
                          : "Search to plot all businesses on the map"}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#DB2777] to-[#F97316]" />
                          Selected
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" />
                          Has Email
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#061124]" />
                          Place
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {selectedPin && (
                  <div className="p-4 border-t border-slate-200 bg-white space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#061124]">{selectedPin.name}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{selectedPin.address}</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] font-mono text-slate-600 shrink-0">
                        {selectedPin.lat.toFixed(4)}, {selectedPin.lon.toFixed(4)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WEBSITE / DOMAIN CONTACT SCANNER ($0) */}
      {activeTab === "website" && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs">
            <form
              onSubmit={handleDirectWebsiteScan}
              className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end"
            >
              <div className="flex-1">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Company Domain or Website URL
                </label>
                <div className="relative">
                  <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="e.g. freshworks.com or https://company.in"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-[#EC4899] focus:outline-none text-sm text-[#061124]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={scanningDomain}
                className="px-5 py-2.5 rounded-xl bg-[#061124] hover:bg-[#0D1E3C] text-white text-sm font-semibold shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {scanningDomain ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Scanning Pages...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 text-[#FB923C]" />
                    <span>Scan Website ($0)</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {websiteScan && (
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
              {/* Company Metadata Banner */}
              <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#DB2777]" />
                    <h2 className="text-base font-bold text-[#061124]">
                      {websiteScan.companyName || websiteScan.domain}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        websiteScan.mxValid
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {websiteScan.mxValid
                        ? `MX Valid (${websiteScan.mxPrimary || "Active"})`
                        : "No MX Record"}
                    </span>
                  </div>
                  {websiteScan.description && (
                    <p className="text-xs text-slate-600 mt-1 max-w-2xl">
                      {websiteScan.description}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Scanned {websiteScan.pagesScanned.length} page(s):{" "}
                    {websiteScan.pagesScanned.join(" • ")}
                  </p>
                </div>

                {/* Phones & Social links found */}
                <div className="flex flex-wrap items-center gap-2">
                  {websiteScan.phones.map((p) => (
                    <span
                      key={p.raw}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-700"
                    >
                      <Phone className="w-3 h-3 text-emerald-600" />
                      {p.e164 || p.raw}
                    </span>
                  ))}
                  {websiteScan.socials.linkedin && (
                    <a
                      href={websiteScan.socials.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#061124] hover:border-slate-300"
                    >
                      LinkedIn ↗
                    </a>
                  )}
                  {websiteScan.socials.instagram && (
                    <a
                      href={websiteScan.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#DB2777] hover:border-pink-200"
                    >
                      Instagram ↗
                    </a>
                  )}
                </div>
              </div>

              {/* Discovered Emails Table */}
              <div className="p-5 sm:p-6">
                <h3 className="text-sm font-bold text-[#061124] mb-3">
                  Public Emails Found ({websiteScan.emails.length})
                </h3>

                {websiteScan.emails.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    No public email addresses were exposed in HTML on {websiteScan.domain}.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {websiteScan.emails.map((em) => {
                      const candidateKey = `scan:${websiteScan.domain}:${em.normalizedEmail}`;
                      const isChecked = Boolean(selectedImportKeys[candidateKey]);
                      const isVerifying = verifyingKey === `${candidateKey}:${em.email}`;
                      const bestPhone =
                        websiteScan.phones[0]?.e164 || websiteScan.phones[0]?.raw || null;

                      return (
                        <div
                          key={em.normalizedEmail}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/50"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {!em.alreadyInContacts && !em.suppressed && (
                              <button
                                type="button"
                                onClick={() =>
                                  toggleCandidate({
                                    key: candidateKey,
                                    email: em.email,
                                    name: websiteScan.companyName || websiteScan.domain,
                                    company: websiteScan.companyName || websiteScan.domain,
                                    phone: bestPhone,
                                    website: websiteScan.url,
                                    address: null,
                                    category: "Website Scan",
                                    city: null,
                                    source: "WEBSITE_SCANNER",
                                    verificationStatus:
                                      (em.existingVerificationStatus as ImportCandidate["verificationStatus"]) ||
                                      "UNVERIFIED",
                                  })
                                }
                                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                                  isChecked
                                    ? "bg-[#DB2777] border-[#DB2777] text-white"
                                    : "border-slate-300 bg-white hover:border-[#DB2777]"
                                }`}
                              >
                                {isChecked && <Check className="w-3.5 h-3.5" />}
                              </button>
                            )}

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono font-semibold text-sm text-[#061124]">
                                  {em.email}
                                </span>
                                <VerificationBadge status={em.existingVerificationStatus} />
                                {em.alreadyInContacts && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                    Already in Contacts
                                  </span>
                                )}
                                {em.suppressed && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                                    Suppressed
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 truncate">
                                Found on: {em.sourcePage}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            disabled={isVerifying}
                            onClick={() => handleVerifyEmail(em.email, candidateKey)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#061124] cursor-pointer disabled:opacity-50 shrink-0"
                          >
                            {isVerifying ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <ShieldCheck className="w-3.5 h-3.5 text-[#DB2777]" />
                            )}
                            <span>Verify with Reoon</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sticky 1-Click Import Footer Bar */}
      {selectedCount > 0 && (
        <div className="fixed bottom-4 inset-x-4 md:left-72 md:right-8 z-40 rounded-2xl bg-[#061124] text-white p-4 shadow-2xl border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#DB2777] to-[#F97316] flex items-center justify-center font-bold text-xs">
              {selectedCount}
            </div>
            <div>
              <p className="text-sm font-bold">
                {selectedCount} Verified / Discovered Lead{selectedCount > 1 ? "s" : ""} Selected
              </p>
              <p className="text-[11px] text-slate-300">
                Tagged <span className="font-mono text-pink-300">lead-finder</span> • Opt-in consent set to PENDING
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={targetListId}
              onChange={(e) => setTargetListId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-[#EC4899]"
            >
              <option value="">Contacts Only (No List)</option>
              {lists.map((l) => (
                <option key={l.id} value={l.id}>
                  Add to List: {l.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={importing}
              onClick={handleImportSelected}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#DB2777] to-[#F97316] hover:opacity-95 text-white text-xs sm:text-sm font-bold shadow-lg cursor-pointer disabled:opacity-50"
            >
              {importing ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              <span>{importing ? "Importing..." : "Save to Contacts"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
