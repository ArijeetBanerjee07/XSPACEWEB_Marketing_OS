"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Zap,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Copy,
  Check,
  Webhook,
  Clock,
} from "lucide-react";

interface IntegrationCardItem {
  id: string;
  name: string;
  category: string;
  status: "CONNECTED" | "READY" | "NOT_CONFIGURED" | "COMING_SOON";
  configured: boolean;
  workspaceCountLabel: string;
  description: string;
  href: string;
  actionLabel: string;
  comingSoon: boolean;
}

interface WebhookEndpointItem {
  name: string;
  url: string;
  verifyTokenConfigured: boolean;
  description: string;
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<IntegrationCardItem[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookEndpointItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadIntegrations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard/integrations");
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to load integrations");
      }
      setIntegrations(json.integrations || []);
      setWebhooks(json.webhooks || []);
    } catch (err: any) {
      setError(err.message || "Failed to fetch integrations");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIntegrations();
  }, [loadIntegrations]);

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-blue-600" />
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Integrations &amp; Webhooks
            </h1>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Live status of connected workspace channels, API keys, media hosting, and inbound webhook endpoints.
          </p>
        </div>

        <button
          type="button"
          onClick={loadIntegrations}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Integration Cards */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">
          Checking workspace connections and server configuration...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {integrations.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-5 shadow-xs flex flex-col justify-between space-y-4 ${
                item.comingSoon
                  ? "border-slate-200 bg-slate-50/70 opacity-80"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {item.category}
                  </span>
                  {item.comingSoon ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="h-3 w-3" />
                      Coming Soon
                    </span>
                  ) : item.status === "CONNECTED" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3" />
                      Connected
                    </span>
                  ) : item.status === "READY" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                      <CheckCircle2 className="h-3 w-3" />
                      Env Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertCircle className="h-3 w-3" />
                      Missing Keys
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-sm font-bold text-slate-900">{item.name}</h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-600">
                  {item.workspaceCountLabel}
                </span>

                {item.comingSoon ? (
                  <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed">
                    Coming Soon
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 hover:bg-slate-800 text-white"
                  >
                    <span>{item.actionLabel}</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inbound Webhooks */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2">
          <Webhook className="h-4 w-4 text-blue-600" />
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Inbound Webhook Endpoints</h2>
            <p className="text-[11px] text-slate-500">
              Configure these callback URLs in Meta App Dashboard and Resend Dashboard for real-time status events.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {webhooks.map((wh) => (
            <div
              key={wh.url}
              className="p-4 md:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900">{wh.name}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{wh.description}</div>
                <div className="mt-1.5 font-mono text-[11px] text-blue-700 bg-blue-50 px-2.5 py-1 rounded border border-blue-100 inline-block break-all">
                  {wh.url}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(wh.url)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer shrink-0 self-start sm:self-center"
              >
                {copiedUrl === wh.url ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
