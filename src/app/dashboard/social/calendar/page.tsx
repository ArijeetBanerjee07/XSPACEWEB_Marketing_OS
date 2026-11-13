"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  CheckCircle2,
  Share2,
  ExternalLink,
  X,
  Layers,
  Filter,
} from "lucide-react";
import Link from "next/link";
import { SocialProvider } from "@/lib/social/types";
import {
  TwitterXLogo,
  FacebookLogo,
  InstagramLogo,
  LinkedInLogo,
} from "@/components/social/SocialLogos";

interface Target {
  id: string;
  providerUrl: string | null;
  account: {
    provider: SocialProvider;
    name: string;
    handle: string | null;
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
  createdAt: string;
  targets: Target[];
}

export default function SocialCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<SocialPost | null>(null);
  const [selectedChannelFilter, setSelectedChannelFilter] = useState<string>("ALL");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const fetchCalendarPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/dashboard/social/posts?limit=100");
      const json = await res.json();
      if (res.ok && json.data) {
        setPosts(json.data);
      }
    } catch (e) {
      console.error("Failed to load calendar posts:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarPosts();
  }, []);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const calendarDays = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];

    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ day: null, dateStr: null });
    }

    for (let d = 1; d <= totalDaysInMonth; d++) {
      const monthStr = (month + 1).toString().padStart(2, "0");
      const dayStr = d.toString().padStart(2, "0");
      const dateStr = `${year}-${monthStr}-${dayStr}`;
      days.push({ day: d, dateStr });
    }

    return days;
  }, [year, month]);

  const filteredPosts = useMemo(() => {
    if (selectedChannelFilter === "ALL") return posts;
    return posts.filter((p) =>
      p.targets.some((t) => t.account.provider === selectedChannelFilter)
    );
  }, [posts, selectedChannelFilter]);

  const postsByDate = useMemo(() => {
    const map: Record<string, SocialPost[]> = {};
    for (const post of filteredPosts) {
      const targetDate = post.scheduledAt || post.publishedAt || post.createdAt;
      if (targetDate) {
        const d = new Date(targetDate);
        const y = d.getFullYear();
        const m = (d.getMonth() + 1).toString().padStart(2, "0");
        const day = d.getDate().toString().padStart(2, "0");
        const key = `${y}-${m}-${day}`;
        if (!map[key]) map[key] = [];
        map[key].push(post);
      }
    }
    return map;
  }, [filteredPosts]);

  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = (now.getMonth() + 1).toString().padStart(2, "0");
    const d = now.getDate().toString().padStart(2, "0");
    return `${y}-${m}-${d}`;
  }, []);

  const renderOfficialLogo = (provider: string, className = "h-3.5 w-3.5") => {
    switch (provider) {
      case "TWITTER":
        return <TwitterXLogo className={`${className} text-black shrink-0`} />;
      case "FACEBOOK":
        return <FacebookLogo className={`${className} shrink-0`} />;
      case "INSTAGRAM":
        return <InstagramLogo className={`${className} shrink-0`} />;
      case "LINKEDIN":
      default:
        return <LinkedInLogo className={`${className} shrink-0`} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6 select-none text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Social Content Calendar
            </h1>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Schedule View
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            View scheduled campaigns, drafts, and past publications across your omnichannel social pipelines.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/social/composer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-xs shadow-blue-500/20 transition-all shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Schedule Post</span>
          </Link>
          <Link
            href="/dashboard/social/posts"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-medium text-xs shadow-xs transition-colors"
          >
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            <span>List View</span>
          </Link>
        </div>
      </div>

      {/* Calendar Navigation & Filters (Light Theme Card) */}
      <div className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Month Navigation */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-1">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2.5 py-0.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-white rounded transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded text-slate-500 hover:text-slate-900 hover:bg-white transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            {monthNames[month]} {year}
          </h2>
        </div>

        {/* Channel Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          <span className="text-xs text-slate-500 flex items-center gap-1 mr-1">
            <Filter className="h-3 w-3" /> Channel:
          </span>
          {["ALL", "LINKEDIN", "TWITTER", "FACEBOOK", "INSTAGRAM"].map((ch) => (
            <button
              key={ch}
              onClick={() => setSelectedChannelFilter(ch)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                selectedChannelFilter === ch
                  ? "bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {ch !== "ALL" && renderOfficialLogo(ch, "h-3 w-3")}
              <span>{ch === "ALL" ? "All Channels" : ch}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Grid (White Card with light border) */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {/* Weekday Headers */}
        <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-center text-xs font-semibold text-slate-600 py-2.5">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 divide-x divide-y divide-slate-200">
          {calendarDays.map((cell, idx) => {
            const isToday = cell.dateStr === todayStr;
            const dayPosts = cell.dateStr ? postsByDate[cell.dateStr] || [] : [];

            return (
              <div
                key={idx}
                className={`min-h-[110px] p-2 flex flex-col justify-between transition-colors ${
                  !cell.day
                    ? "bg-slate-50/60 opacity-50 cursor-default"
                    : isToday
                    ? "bg-blue-50/40 hover:bg-blue-50/60"
                    : "bg-white hover:bg-slate-50/70"
                }`}
              >
                {cell.day ? (
                  <>
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold h-6 w-6 rounded-full flex items-center justify-center ${
                          isToday
                            ? "bg-blue-600 text-white shadow-xs"
                            : "text-slate-700"
                        }`}
                      >
                        {cell.day}
                      </span>

                      {dayPosts.length > 0 && (
                        <span className="text-[10px] text-slate-400 font-mono">
                          {dayPosts.length} post{dayPosts.length > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>

                    {/* Posts for this day */}
                    <div className="mt-1.5 space-y-1 overflow-y-auto max-h-[85px] scrollbar-none">
                      {dayPosts.map((post) => {
                        const isPublished =
                          post.status === "PUBLISHED" || post.status === "PARTIALLY_PUBLISHED";
                        const isScheduled = post.status === "SCHEDULED";
                        const prov = post.targets[0]?.account.provider || "LINKEDIN";

                        return (
                          <div
                            key={post.id}
                            onClick={() => setSelectedPost(post)}
                            className={`p-1.5 rounded-md text-[11px] font-medium truncate cursor-pointer transition-all border shadow-2xs ${
                              isPublished
                                ? "bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100"
                                : isScheduled
                                ? "bg-sky-50 border-sky-200 text-sky-800 hover:bg-sky-100"
                                : "bg-slate-100 border-slate-200 text-slate-800 hover:bg-slate-200"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 truncate">
                              {renderOfficialLogo(prov, "h-3 w-3")}
                              <span className="truncate">{post.content}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Post Detail Modal (Light Theme) */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase border ${
                    selectedPost.status.includes("PUBLISHED")
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : selectedPost.status === "SCHEDULED"
                      ? "bg-sky-50 text-sky-700 border-sky-200"
                      : "bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  {selectedPost.status}
                </span>
                <span className="text-xs text-slate-500 font-medium">Post Details</span>
              </div>
              <button
                onClick={() => setSelectedPost(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="text-xs text-slate-800 whitespace-pre-line bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed max-h-48 overflow-y-auto">
              {selectedPost.content}
            </div>

            {selectedPost.mediaUrls.length > 0 && (
              <div className="rounded-xl overflow-hidden border border-slate-200 max-h-40">
                <img
                  src={selectedPost.mediaUrls[0]}
                  alt="post media"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="space-y-1.5 pt-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Target Accounts:
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedPost.targets.map((tgt) => (
                  <div
                    key={tgt.id}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-xs text-slate-800"
                  >
                    {renderOfficialLogo(tgt.account.provider, "h-3.5 w-3.5")}
                    <span className="font-medium">{tgt.account.name}</span>
                    {tgt.providerUrl && (
                      <a
                        href={tgt.providerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline inline-flex items-center gap-0.5 ml-1"
                      >
                        <ExternalLink className="h-3 w-3" /> Live
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedPost(null)}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <Link
                href="/dashboard/social/posts"
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer"
              >
                Manage in Posts Hub
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
