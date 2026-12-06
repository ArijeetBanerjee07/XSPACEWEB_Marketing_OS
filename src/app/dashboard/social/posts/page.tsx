"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Share2,
  Send,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
  Plus,
  Trash2,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  FileText,
  Filter,
} from "lucide-react";
import Link from "next/link";
import {
  TwitterXLogo,
  FacebookLogo,
  InstagramLogo,
  LinkedInLogo,
} from "@/components/social/SocialLogos";

interface Target {
  id: string;
  status: string;
  providerPostId: string | null;
  providerUrl: string | null;
  errorMessage?: string | null;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  account: {
    id: string;
    provider: string;
    name: string;
    handle: string | null;
    avatarUrl: string | null;
  };
}

interface SocialPost {
  id: string;
  title: string | null;
  content: string;
  mediaUrls: string[];
  status: string;
  scheduledAt: string | null;
  publishedAt: string | null;
  requiresApproval: boolean;
  rejectionReason: string | null;
  createdAt: string;
  user?: {
    id: string;
    name: string | null;
    email: string;
  } | null;
  targets: Target[];
}

export default function SocialPostsPage() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [dispatching, setDispatching] = useState(false);

  const [kpis, setKpis] = useState({
    totalPosts: 0,
    drafts: 0,
    scheduled: 0,
    inReview: 0,
    published: 0,
    failed: 0,
  });

  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 4000);
  };

  const handleRunDispatcher = async () => {
    try {
      setDispatching(true);
      const res = await fetch("/api/dashboard/social/posts/dispatch", { method: "POST" });
      const json = await res.json();
      if (res.ok) {
        showNotice("success", json.message || "Processed scheduled posts!");
        fetchPosts();
      } else {
        showNotice("error", json.error || "Failed to run dispatcher");
      }
    } catch {
      showNotice("error", "Error triggering dispatcher");
    } finally {
      setDispatching(false);
    }
  };

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (currentTab !== "ALL") params.set("status", currentTab);
      if (search.trim()) params.set("search", search.trim());
      params.set("page", page.toString());
      params.set("limit", "10");

      const res = await fetch(`/api/dashboard/social/posts?${params.toString()}`);
      const json = await res.json();
      if (res.ok) {
        setPosts(json.data || []);
        if (json.pagination) setPagination(json.pagination);
        if (json.kpis) setKpis(json.kpis);
      } else {
        showNotice("error", json.error || "Failed to load posts");
      }
    } catch {
      showNotice("error", "Network error loading posts");
    } finally {
      setLoading(false);
    }
  }, [currentTab, search, page]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handlePublishNow = async (id: string) => {
    try {
      setActionInProgress(id);
      const res = await fetch(`/api/dashboard/social/posts/${id}/publish`, {
        method: "POST",
      });
      const json = await res.json();
      if (res.ok) {
        showNotice("success", "Post published live across authorized channels!");
        fetchPosts();
      } else {
        showNotice("error", json.error || "Failed to publish post");
      }
    } catch {
      showNotice("error", "Error publishing post");
    } finally {
      setActionInProgress(null);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      setActionInProgress(id);
      const res = await fetch(`/api/dashboard/social/posts/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "APPROVE" }),
      });
      const json = await res.json();
      if (res.ok) {
        showNotice("success", "Post approved by reviewer!");
        fetchPosts();
      } else {
        showNotice("error", json.error || "Failed to approve post");
      }
    } catch {
      showNotice("error", "Error approving post");
    } finally {
      setActionInProgress(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await fetch(`/api/dashboard/social/posts/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showNotice("success", "Post removed");
        fetchPosts();
      } else {
        showNotice("error", "Failed to delete post");
      }
    } catch {
      showNotice("error", "Error deleting post");
    }
  };

  const formatDateTime = (dateStr?: string | null) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderProviderLogo = (provider: string) => {
    switch (provider) {
      case "TWITTER":
        return <TwitterXLogo className="h-3.5 w-3.5 text-black shrink-0" />;
      case "FACEBOOK":
        return <FacebookLogo className="h-3.5 w-3.5 shrink-0" />;
      case "INSTAGRAM":
        return <InstagramLogo className="h-3.5 w-3.5 shrink-0" />;
      case "LINKEDIN":
      default:
        return <LinkedInLogo className="h-3.5 w-3.5 shrink-0" />;
    }
  };

  const tabs = [
    { id: "ALL", label: "All Posts", count: kpis.totalPosts },
    { id: "SCHEDULED", label: "Scheduled", count: kpis.scheduled },
    { id: "APPROVALS", label: "In Review", count: kpis.inReview },
    { id: "PUBLISHED", label: "Published", count: kpis.published },
    { id: "DRAFTS", label: "Drafts", count: kpis.drafts },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Social Posts & Approvals
            </h1>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Overview
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Review scheduled content, approve drafts, monitor published feeds, and track multi-channel distribution.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleRunDispatcher}
            disabled={dispatching}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-medium text-xs shadow-xs transition-colors cursor-pointer"
            title="Scan and immediately publish any scheduled posts whose release time has arrived"
          >
            <Clock className={`h-3.5 w-3.5 text-sky-600 ${dispatching ? "animate-spin" : ""}`} />
            <span>{dispatching ? "Processing..." : "Process Due Posts"}</span>
          </button>

          <Link
            href="/dashboard/social/calendar"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-medium text-xs shadow-xs transition-colors"
          >
            <Calendar className="h-3.5 w-3.5 text-blue-600" />
            <span>Calendar</span>
          </Link>
          <Link
            href="/dashboard/social/composer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-xs shadow-blue-500/20 transition-all shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Create Post</span>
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

      {/* KPI Cards (Matching Email Marketing Light Style) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 truncate">Total Posts</span>
            <div className="p-1.5 rounded-lg border bg-blue-50 border-blue-100">
              <Share2 className="h-4 w-4 text-blue-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {loading ? (
                <div className="h-7 w-12 bg-slate-100 animate-pulse rounded" />
              ) : (
                kpis.totalPosts.toLocaleString()
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-1">Across all channels</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 truncate">Scheduled</span>
            <div className="p-1.5 rounded-lg border bg-sky-50 border-sky-100">
              <Clock className="h-4 w-4 text-sky-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-sky-700 tracking-tight">
              {loading ? (
                <div className="h-7 w-12 bg-slate-100 animate-pulse rounded" />
              ) : (
                kpis.scheduled.toLocaleString()
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-1">Upcoming calendar sends</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 truncate">In Review</span>
            <div className="p-1.5 rounded-lg border bg-amber-50 border-amber-100">
              <ShieldCheck className="h-4 w-4 text-amber-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-amber-700 tracking-tight">
              {loading ? (
                <div className="h-7 w-12 bg-slate-100 animate-pulse rounded" />
              ) : (
                kpis.inReview.toLocaleString()
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-1">Awaiting reviewer approval</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 truncate">Published</span>
            <div className="p-1.5 rounded-lg border bg-emerald-50 border-emerald-100">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-emerald-700 tracking-tight">
              {loading ? (
                <div className="h-7 w-12 bg-slate-100 animate-pulse rounded" />
              ) : (
                kpis.published.toLocaleString()
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-1">Live on official feeds</p>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between col-span-2 md:col-span-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 truncate">Drafts</span>
            <div className="p-1.5 rounded-lg border bg-slate-100 border-slate-200">
              <FileText className="h-4 w-4 text-slate-600" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-700 tracking-tight">
              {loading ? (
                <div className="h-7 w-12 bg-slate-100 animate-pulse rounded" />
              ) : (
                kpis.drafts.toLocaleString()
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate mt-1">Saved drafts</p>
          </div>
        </div>
      </div>

      {/* Filter Bar & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search posts by content or title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-xs transition-colors"
              />
            </div>

            <button
              onClick={fetchPosts}
              disabled={loading}
              className="p-2 rounded-lg border border-slate-300 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 shadow-xs transition-colors cursor-pointer"
              title="Refresh posts"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-blue-600" : ""}`} />
            </button>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-slate-200 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setCurrentTab(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-700 border border-blue-200 font-semibold shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium border border-transparent"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                    isActive
                      ? "bg-blue-200/60 text-blue-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Posts Table / List (White Card Container) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading social posts...</div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mx-auto">
              <Share2 className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">No posts in this view</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Create your first multi-network social post or schedule it onto the calendar.
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard/social/composer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                <Plus className="h-3.5 w-3.5" /> Open Composer
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {posts.map((post) => {
              const isPending = post.status === "PENDING_APPROVAL";
              const isScheduled = post.status === "SCHEDULED";
              const isPublished = post.status === "PUBLISHED" || post.status === "PARTIALLY_PUBLISHED";
              const isDraft = post.status === "DRAFT";

              return (
                <div
                  key={post.id}
                  className="p-4 md:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                >
                  <div className="flex-1 space-y-2">
                    {/* Status & Timing Bar */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          isPublished
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : isScheduled
                            ? "bg-sky-50 text-sky-700 border-sky-200"
                            : isPending
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {post.status.replace("_", " ")}
                      </span>

                      {isScheduled && post.scheduledAt && (
                        <span className="text-[11px] text-sky-600 font-medium flex items-center gap-1">
                          <Clock className="h-3 w-3" /> Scheduled for {formatDateTime(post.scheduledAt)}
                        </span>
                      )}

                      {isPublished && post.publishedAt && (
                        <span className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Published {formatDateTime(post.publishedAt)}
                        </span>
                      )}

                      <span className="text-[11px] text-slate-400">
                        Created {formatDateTime(post.createdAt)}
                      </span>
                    </div>

                    {/* Content Preview */}
                    <p className="text-xs text-slate-700 font-normal line-clamp-2 leading-relaxed">
                      {post.content}
                    </p>

                    {/* Target Channels with Official Logos */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {post.targets.map((tgt) => (
                        <div
                          key={tgt.id}
                          title={tgt.errorMessage || undefined}
                          className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-[11px] ${
                            tgt.status === "FAILED"
                              ? "bg-rose-50 border-rose-200 text-rose-700"
                              : "bg-slate-50 border-slate-200 text-slate-700"
                          }`}
                        >
                          {renderProviderLogo(tgt.account.provider)}
                          <span className="font-medium">{tgt.account.name}</span>
                          {tgt.status === "FAILED" && (
                            <span className="text-[10px] font-semibold text-rose-600 ml-1">
                              (Failed{tgt.errorMessage ? `: ${tgt.errorMessage.slice(0, 60)}` : ""})
                            </span>
                          )}
                          {tgt.providerUrl && (
                            <a
                              href={tgt.providerUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 ml-1 inline-flex items-center"
                              title="View Live Post"
                            >
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Actions Column */}
                  <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                    {isPending && (
                      <button
                        onClick={() => handleApprove(post.id)}
                        disabled={actionInProgress === post.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}

                    {(isDraft || isScheduled) && (
                      <button
                        onClick={() => handlePublishNow(post.id)}
                        disabled={actionInProgress === post.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {actionInProgress === post.id ? "Publishing..." : "Publish Now"}
                      </button>
                    )}

                    <button
                      onClick={() => handleDelete(post.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
