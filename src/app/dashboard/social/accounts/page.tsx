"use client";

import { useEffect, useState } from "react";
import {
  Share2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Layers,
  ShieldCheck,
  ExternalLink,
  KeyRound,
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
  hasOAuthToken?: boolean;
  tokenExpiresAt?: string | null;
  status: string;
  createdAt: string;
  _count?: {
    postTargets: number;
  };
}

interface OAuthConfigured {
  meta: boolean;
  linkedin: boolean;
  twitter: boolean;
}

export default function SocialAccountsPage() {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [oauthConfigured, setOauthConfigured] = useState<OAuthConfigured>({
    meta: true,
    linkedin: true,
    twitter: true,
  });
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 6500);
  };

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard/social/accounts");
      const json = await res.json();
      if (res.ok) {
        setAccounts(json.data || []);
        if (json.oauthConfigured) {
          setOauthConfigured(json.oauthConfigured);
        }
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

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const connected = params.get("connected");
      const count = params.get("count");
      const error = params.get("error");

      if (connected) {
        showNotice(
          "success",
          `Successfully connected ${count || "your"} ${connected.toUpperCase()} channel(s) via official OAuth!`
        );
        window.history.replaceState({}, "", "/dashboard/social/accounts");
      } else if (error) {
        showNotice("error", error);
        window.history.replaceState({}, "", "/dashboard/social/accounts");
      }
    }
  }, []);

  const handleConnectOAuth = (provider: "meta" | "linkedin" | "twitter") => {
    window.location.href = `/api/dashboard/social/oauth/${provider}`;
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to disconnect ${name}?`)) return;
    try {
      const res = await fetch(`/api/dashboard/social/accounts?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showNotice("success", `Disconnected "${name}".`);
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
      provider: "FACEBOOK" as const,
      oauthProvider: "meta" as const,
      label: "Facebook Pages",
      desc: "Publish posts & media to your Pages",
      configured: oauthConfigured.meta,
      comingSoon: false,
      ctaLabel: "Connect via Meta OAuth",
    },
    {
      provider: "INSTAGRAM" as const,
      oauthProvider: "meta" as const,
      label: "Instagram Business",
      desc: "Reels, carousels & feed via Meta Graph API",
      configured: oauthConfigured.meta,
      comingSoon: false,
      ctaLabel: "Connect via Meta OAuth",
    },
    {
      provider: "LINKEDIN" as const,
      oauthProvider: "linkedin" as const,
      label: "LinkedIn",
      desc: "Share updates directly to your profile",
      configured: oauthConfigured.linkedin,
      comingSoon: true,
      ctaLabel: "Coming Soon",
    },
    {
      provider: "TWITTER" as const,
      oauthProvider: "twitter" as const,
      label: "X (Twitter)",
      desc: "Tweets & threads via OAuth 2.0 PKCE",
      configured: oauthConfigured.twitter,
      comingSoon: true,
      ctaLabel: "Coming Soon",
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
              Multi-Tenant OAuth
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Each workspace connects its own official Facebook &amp; Instagram accounts via OAuth 2.0 to publish live. LinkedIn and X are coming soon.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => handleConnectOAuth("meta")}
            disabled={!oauthConfigured.meta}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            <FacebookLogo className="h-4 w-4 brightness-0 invert" />
            <span>Connect Facebook &amp; Instagram</span>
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

      {/* OAuth Requirements & Enablement Guide */}
      <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900">
                How Meta Facebook &amp; Instagram Embedded Login Works
              </div>
              <p className="text-[11px] text-slate-600">
                When you click <strong>Connect Facebook &amp; Instagram</strong>, you authorize your own Facebook Pages and linked Instagram Business/Creator accounts via OAuth 2.0. Tokens are AES-256 encrypted per workspace and never shared across users.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono bg-white border border-blue-200 text-blue-700 px-2.5 py-1 rounded-md shrink-0 self-start sm:self-center">
            Graph API v21.0
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-2 border-t border-blue-200/70 text-[11px]">
          <div className="bg-white/80 rounded-lg p-2.5 border border-blue-100 space-y-1">
            <div className="font-semibold text-slate-900">1. Facebook Page Requirement</div>
            <p className="text-slate-600">
              You must own or have admin/full control of at least one <strong>Facebook Page</strong>. Personal profiles alone cannot be published to via Meta API.
            </p>
          </div>
          <div className="bg-white/80 rounded-lg p-2.5 border border-blue-100 space-y-1">
            <div className="font-semibold text-slate-900">2. Instagram Linking Requirement</div>
            <p className="text-slate-600">
              Switch Instagram to a <strong>Professional (Business/Creator)</strong> account and link it to your Facebook Page under <em>Page Settings &rarr; Linked Accounts</em>.
            </p>
          </div>
          <div className="bg-white/80 rounded-lg p-2.5 border border-blue-100 space-y-1">
            <div className="font-semibold text-slate-900">3. Granted Scopes &amp; Media</div>
            <p className="text-slate-600">
              Approve <code className="font-mono text-blue-700">pages_manage_posts</code> &amp; <code className="font-mono text-blue-700">instagram_content_publish</code>. Instagram requires at least one uploaded or HTTPS image/video.
            </p>
          </div>
        </div>
      </div>

      {/* Network Connect Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {networks.map((net) => {
          const connectedForProv = accounts.filter(
            (a) => a.provider === net.provider && a.hasOAuthToken
          );
          const isConnected = connectedForProv.length > 0;

          return (
            <div
              key={net.provider}
              className={`p-4 rounded-xl border shadow-xs transition-all flex flex-col justify-between space-y-4 ${
                net.comingSoon
                  ? "border-slate-200/80 bg-slate-50/70 opacity-85"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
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

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  {net.comingSoon ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border bg-amber-50 text-amber-700 border-amber-200">
                      Coming Soon
                    </span>
                  ) : (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        isConnected
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {isConnected ? `${connectedForProv.length} Authorized` : "Not Connected"}
                    </span>
                  )}

                  <span className="text-[11px] text-slate-500 font-medium">
                    {net.comingSoon
                      ? "In Development"
                      : net.configured
                      ? "OAuth Ready"
                      : "Env Missing"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!net.comingSoon) handleConnectOAuth(net.oauthProvider);
                  }}
                  disabled={net.comingSoon || !net.configured}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:bg-white"
                >
                  {!net.comingSoon && <ExternalLink className="h-3.5 w-3.5 text-blue-600" />}
                  <span>
                    {net.comingSoon
                      ? "Coming Soon"
                      : isConnected
                      ? "Add / Reconnect"
                      : net.ctaLabel}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Connected Accounts List */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Active Authorized Channels ({accounts.length})
            </h2>
            <p className="text-xs text-slate-500">
              Workspace-scoped social pages and profiles authorized via OAuth 2.0.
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
            <h3 className="text-sm font-semibold text-slate-800">No social accounts connected yet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Connect your Facebook Page or Instagram Business profile via Meta OAuth above to start publishing live. LinkedIn and X are coming soon.
            </p>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => handleConnectOAuth("meta")}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs hover:from-blue-700 hover:to-indigo-700 transition-all cursor-pointer"
              >
                <span>Connect Facebook &amp; Instagram</span>
              </button>
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
              >
                <span>LinkedIn (Coming Soon)</span>
              </button>
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed"
              >
                <span>X (Coming Soon)</span>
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
                    <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 mt-0.5">
                      {account.handle && <span className="font-mono">{account.handle}</span>}
                      <span>•</span>
                      {account.hasOAuthToken ? (
                        <span className="flex items-center gap-1 text-emerald-600 font-medium">
                          <CheckCircle2 className="h-3 w-3" /> Authorized via OAuth
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-600 font-medium">
                          <KeyRound className="h-3 w-3" /> Missing OAuth Token — Reconnect Required
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-xs text-slate-500 font-medium">
                    {account._count?.postTargets || 0} posts
                  </span>
                  {account.provider === "LINKEDIN" || account.provider === "TWITTER" ? (
                    <span className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-amber-50 text-amber-700 border border-amber-200">
                      Coming Soon
                    </span>
                  ) : !account.hasOAuthToken ? (
                    <button
                      onClick={() => handleConnectOAuth("meta")}
                      className="px-2.5 py-1 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                    >
                      Reconnect
                    </button>
                  ) : null}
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
    </div>
  );
}
