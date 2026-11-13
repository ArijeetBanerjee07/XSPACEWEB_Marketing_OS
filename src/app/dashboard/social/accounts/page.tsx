"use client";

import { useEffect, useState } from "react";
import {
  Share2,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Layers,
} from "lucide-react";
import Link from "next/link";
import {
  TwitterXLogo,
  FacebookLogo,
  InstagramLogo,
  LinkedInLogo,
} from "@/components/social/SocialLogos";

interface SocialAccount {
  id: string;
  provider: "LINKEDIN" | "TWITTER" | "FACEBOOK" | "INSTAGRAM";
  providerAccountId: string;
  name: string;
  handle: string | null;
  avatarUrl: string | null;
  status: string;
  createdAt: string;
  _count?: {
    postTargets: number;
  };
}

export default function SocialAccountsPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<{
    provider: "LINKEDIN" | "TWITTER" | "FACEBOOK" | "INSTAGRAM";
    name: string;
    handle: string;
    avatarUrl: string;
  }>({
    provider: "LINKEDIN",
    name: "",
    handle: "",
    avatarUrl: "",
  });

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 4000);
  };

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard/social/accounts");
      const json = await res.json();
      if (res.ok) {
        setAccounts(json.data || []);
      } else {
        showNotice("error", json.error || "Failed to load accounts");
      }
    } catch {
      showNotice("error", "Network error loading accounts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleSeedDefaults = async () => {
    try {
      setSeeding(true);
      const res = await fetch("/api/dashboard/social/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_defaults" }),
      });
      const json = await res.json();
      if (res.ok) {
        setAccounts(json.data || []);
        showNotice("success", "Successfully connected official sandbox profiles for LinkedIn, X, Facebook & Instagram!");
      } else {
        showNotice("error", json.error || "Failed to initialize profiles");
      }
    } catch {
      showNotice("error", "Failed to seed demo accounts");
    } finally {
      setSeeding(false);
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/dashboard/social/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (res.ok) {
        showNotice("success", `Connected account: ${formData.name}`);
        setModalOpen(false);
        setFormData({ provider: "LINKEDIN", name: "", handle: "", avatarUrl: "" });
        fetchAccounts();
      } else {
        showNotice("error", json.error || "Failed to connect account");
      }
    } catch {
      showNotice("error", "Error creating account");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to disconnect ${name}?`)) return;
    try {
      const res = await fetch(`/api/dashboard/social/accounts?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showNotice("success", "Account disconnected");
        fetchAccounts();
      } else {
        showNotice("error", "Failed to disconnect account");
      }
    } catch {
      showNotice("error", "Error disconnecting account");
    }
  };

  const renderOfficialLogo = (provider: string, className = "h-5 w-5") => {
    switch (provider) {
      case "TWITTER":
        return <TwitterXLogo className={`${className} text-black`} />;
      case "FACEBOOK":
        return <FacebookLogo className={className} />;
      case "INSTAGRAM":
        return <InstagramLogo className={className} />;
      case "LINKEDIN":
      default:
        return <LinkedInLogo className={className} />;
    }
  };

  const networks = [
    {
      provider: "LINKEDIN" as const,
      label: "LinkedIn",
      desc: "Company Pages & Profiles",
      badge: "Professional Network",
    },
    {
      provider: "TWITTER" as const,
      label: "X (Twitter)",
      desc: "Tweets & Threads",
      badge: "Real-time Broadcast",
    },
    {
      provider: "FACEBOOK" as const,
      label: "Facebook",
      desc: "Pages & Communities",
      badge: "Meta Platform",
    },
    {
      provider: "INSTAGRAM" as const,
      label: "Instagram",
      desc: "Professional & Creator",
      badge: "Visual Commerce",
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Connected Social Accounts
            </h1>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Omnichannel
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Manage official authorized accounts across LinkedIn, X (Twitter), Facebook & Instagram.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {accounts.length === 0 && (
            <button
              onClick={handleSeedDefaults}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{seeding ? "Connecting..." : "One-Click Sandbox Profiles"}</span>
            </button>
          )}

          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-xs shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Connect Account</span>
          </button>

          <Link
            href="/dashboard/social/composer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-medium text-xs shadow-xs transition-colors"
          >
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            <span>Open Composer</span>
          </Link>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-lg text-xs font-medium border ${
            notice.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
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

      {/* Network Overview Cards (Light Theme with Official Logos) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {networks.map((net) => {
          const connectedForProv = accounts.filter((a) => a.provider === net.provider);
          const isConnected = connectedForProv.length > 0;

          return (
            <div
              key={net.provider}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center p-2 shadow-xs">
                    {renderOfficialLogo(net.provider, "h-6 w-6")}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{net.label}</h3>
                    <p className="text-[11px] text-slate-500">{net.desc}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    isConnected
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {isConnected ? `${connectedForProv.length} Connected` : "Not Connected"}
                </span>

                <span className="text-[11px] text-slate-500 font-medium">
                  {isConnected
                    ? `${connectedForProv.reduce((acc, curr) => acc + (curr._count?.postTargets || 0), 0)} Posts`
                    : "Official API"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Connected Accounts Table / List (White Card Container) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Active Authorized Channels ({accounts.length})
            </h2>
            <p className="text-xs text-slate-500">
              Profiles and pages authorized to publish content directly from NexaReach.
            </p>
          </div>
          <button
            onClick={fetchAccounts}
            className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            title="Refresh accounts"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-blue-600" : ""}`} />
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading authorized channels...</div>
        ) : accounts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto">
              <Share2 className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">No social accounts connected</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Connect your LinkedIn, X, Facebook, or Instagram accounts to start publishing, scheduling, and previewing content.
            </p>
            <div className="pt-2">
              <button
                onClick={handleSeedDefaults}
                disabled={seeding}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer"
              >
                {seeding ? "Connecting Profiles..." : "Enable One-Click Sandbox Profiles"}
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="p-4 md:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div className="relative">
                    {account.avatarUrl ? (
                      <img
                        src={account.avatarUrl}
                        alt={account.name}
                        className="h-11 w-11 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <div className="h-11 w-11 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center">
                        {renderOfficialLogo(account.provider, "h-5 w-5")}
                      </div>
                    )}
                    <div className="absolute -bottom-1 -right-1 p-0.5 rounded-full bg-white shadow-xs border border-slate-200">
                      {renderOfficialLogo(account.provider, "h-3.5 w-3.5")}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">{account.name}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {account.provider}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-500 mt-0.5">
                      {account.handle && <span className="font-mono">{account.handle}</span>}
                      <span>•</span>
                      <span className="flex items-center gap-1 text-emerald-600 font-medium">
                        <CheckCircle2 className="h-3 w-3" /> Active Connection
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-xs text-slate-500 font-medium">
                    {account._count?.postTargets || 0} scheduled / published
                  </span>
                  <button
                    onClick={() => handleDelete(account.id, account.name)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Disconnect account"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manual Connection Modal (Light Theme) */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Connect New Channel</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1.5">Network Platform</label>
                <div className="grid grid-cols-2 gap-2">
                  {networks.map((net) => (
                    <button
                      key={net.provider}
                      type="button"
                      onClick={() => setFormData({ ...formData, provider: net.provider })}
                      className={`flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all cursor-pointer ${
                        formData.provider === net.provider
                          ? "bg-blue-50 border-blue-400 text-blue-900 font-semibold"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {renderOfficialLogo(net.provider, "h-4 w-4")}
                      <span>{net.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1.5">Account / Page Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NexaReach Global"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1.5">Handle / Username</label>
                <input
                  type="text"
                  placeholder="e.g. @nexareach"
                  value={formData.handle}
                  onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1.5">Avatar Image URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.avatarUrl}
                  onChange={(e) => setFormData({ ...formData, avatarUrl: e.target.value })}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-3.5 py-2 text-xs rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs hover:from-blue-700 hover:to-indigo-700 cursor-pointer"
                >
                  Save Connection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
