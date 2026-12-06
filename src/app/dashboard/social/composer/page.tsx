"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Share2,
  Calendar,
  Send,
  Sparkles,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Eye,
  Clock,
  ShieldCheck,
  ChevronRight,
  MessageCircle,
  Repeat2,
  Heart,
  Bookmark,
  ThumbsUp,
  MessageSquare,
  Share,
  SendHorizontal,
  X,
  Plus,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { NETWORK_RULES, SocialProvider } from "@/lib/social/types";
import {
  TwitterXLogo,
  FacebookLogo,
  InstagramLogo,
  LinkedInLogo,
} from "@/components/social/SocialLogos";

interface SocialAccount {
  id: string;
  provider: SocialProvider;
  name: string;
  handle: string | null;
  avatarUrl: string | null;
  status: string;
}

export default function SocialComposerPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [selectedAccountIds, setSelectedAccountIds] = useState<string[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);

  // Content state
  const [universalContent, setUniversalContent] = useState("");
  const [customContentMap, setCustomContentMap] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"universal" | string>("universal");
  const [mediaUrls, setMediaUrls] = useState<string[]>([
    "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80",
  ]);
  const [newMediaInput, setNewMediaInput] = useState("");

  // Scheduling & approval state
  const [isScheduleMode, setIsScheduleMode] = useState(false);
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("10:00");

  // Active preview network (LinkedIn & Twitter are currently Coming Soon)
  const [previewNetwork, setPreviewNetwork] = useState<SocialProvider>("FACEBOOK");

  const isProviderComingSoon = (provider: SocialProvider) =>
    provider === "LINKEDIN" || provider === "TWITTER";

  // Submitting
  const [submitting, setSubmitting] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 4500);
  };

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoadingAccounts(true);
        const res = await fetch("/api/dashboard/social/accounts");
        const json = await res.json();
        if (res.ok && json.data) {
          setAccounts(json.data);
          const liveAccounts = (json.data as SocialAccount[]).filter(
            (a) => !isProviderComingSoon(a.provider)
          );
          if (liveAccounts.length > 0) {
            setSelectedAccountIds(liveAccounts.map((a) => a.id));
            setPreviewNetwork(liveAccounts[0].provider);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingAccounts(false);
      }
    };
    fetchAccounts();
  }, []);

  const toggleAccount = (id: string) => {
    const target = accounts.find((a) => a.id === id);
    if (target && isProviderComingSoon(target.provider)) {
      return;
    }
    if (selectedAccountIds.includes(id)) {
      setSelectedAccountIds(selectedAccountIds.filter((x) => x !== id));
    } else {
      setSelectedAccountIds([...selectedAccountIds, id]);
    }
  };

  const handleAddMedia = () => {
    if (!newMediaInput.trim()) return;
    setMediaUrls([...mediaUrls, newMediaInput.trim()]);
    setNewMediaInput("");
  };

  const handleRemoveMedia = (index: number) => {
    setMediaUrls(mediaUrls.filter((_, i) => i !== index));
  };

  const handleUploadImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingMedia(true);
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "social");
      const res = await fetch("/api/upload/image", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Image upload failed");
      }
      setMediaUrls((prev) => [...prev, json.url]);
      showNotice("success", "Image uploaded to public CDN and ready for Facebook & Instagram!");
    } catch (err: any) {
      showNotice("error", err.message || "Failed to upload image");
    } finally {
      setUploadingMedia(false);
      e.target.value = "";
    }
  };

  const selectedAccounts = accounts.filter((a) => selectedAccountIds.includes(a.id));

  const activePreviewAccount =
    selectedAccounts.find((a) => a.provider === previewNetwork) ||
    accounts.find((a) => a.provider === previewNetwork) || {
      id: "preview",
      provider: previewNetwork,
      name: "NexaReach Marketing",
      handle: "@nexareach",
      avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
      status: "ACTIVE",
    };

  const getEffectiveContent = (accountId?: string) => {
    if (accountId && customContentMap[accountId]?.trim()) {
      return customContentMap[accountId];
    }
    return universalContent;
  };

  const activeContent = getEffectiveContent(
    activeTab !== "universal" ? activeTab : undefined
  );

  const previewContent = getEffectiveContent(activePreviewAccount.id);

  // Character validation
  const rules = NETWORK_RULES[previewNetwork];
  const charCount = previewContent.length;
  const isOverLimit = charCount > rules.maxCharacters;

  const renderOfficialLogo = (provider: string, className = "h-4 w-4") => {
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

  const handleSubmit = async (action: "publish" | "schedule" | "draft" | "approval") => {
    if (!universalContent.trim() && mediaUrls.length === 0) {
      showNotice("error", "Please add text or media before proceeding.");
      return;
    }

    if (selectedAccountIds.length === 0) {
      showNotice("error", "Please select at least one social target account.");
      return;
    }

    const hasInstagram = selectedAccounts.some((a) => a.provider === "INSTAGRAM");
    if (hasInstagram && mediaUrls.length === 0) {
      showNotice("error", "Instagram requires at least one image or video attachment.");
      return;
    }

    try {
      setSubmitting(true);

      let status = "DRAFT";
      let scheduledAt: string | null = null;
      let publishNow = false;

      if (action === "publish") {
        publishNow = true;
      } else if (action === "schedule") {
        status = "SCHEDULED";
        if (!scheduledDate) {
          showNotice("error", "Please specify a schedule date.");
          setSubmitting(false);
          return;
        }
        scheduledAt = new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString();
      } else if (action === "approval") {
        status = "PENDING_APPROVAL";
        if (scheduledDate) {
          scheduledAt = new Date(`${scheduledDate}T${scheduledTime}:00`).toISOString();
        }
      }

      const payload = {
        title: universalContent.slice(0, 50).trim() + "...",
        content: universalContent,
        mediaUrls,
        targetAccountIds: selectedAccountIds,
        customTargetContent: customContentMap,
        status,
        scheduledAt,
        publishNow,
      };

      const res = await fetch("/api/dashboard/social/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (res.ok) {
        const postData = json.data;
        if (publishNow && postData?.status === "FAILED") {
          const firstErr = postData.targets?.find((t: any) => t.errorMessage)?.errorMessage;
          showNotice("error", firstErr || "Publishing failed on target network(s).");
          return;
        }
        if (publishNow && postData?.status === "PARTIALLY_PUBLISHED") {
          showNotice("error", "Some target networks published, while others failed. Check Posts view for details.");
        } else {
          showNotice(
            "success",
            publishNow
              ? "Post published live across selected networks!"
              : action === "schedule"
              ? "Post scheduled successfully in Content Calendar!"
              : action === "approval"
              ? "Post submitted for reviewer approval!"
              : "Draft saved!"
          );
        }
        setTimeout(() => {
          router.push("/dashboard/social/posts");
        }, 1200);
      } else {
        showNotice("error", json.error || "Failed to submit post");
      }
    } catch {
      showNotice("error", "Network error submitting post");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6 select-none text-slate-900">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Link href="/dashboard/social/posts" className="hover:text-slate-800">
              Social Publishing
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-slate-800 font-medium">Post Composer</span>
          </div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              Omnichannel Post Composer
            </h1>
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
              Multi-Network
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-0.5">
            Compose once, customize per channel, preview in live simulated feeds, and schedule across networks.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/social/calendar"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-medium text-xs shadow-xs transition-colors"
          >
            <Calendar className="h-3.5 w-3.5 text-blue-600" />
            <span>Calendar</span>
          </Link>
          <Link
            href="/dashboard/social/accounts"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-medium text-xs shadow-xs transition-colors"
          >
            <Share2 className="h-3.5 w-3.5 text-indigo-600" />
            <span>Manage Accounts</span>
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

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Composer Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Target Account Selector */}
          <div className="p-4.5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Share2 className="h-3.5 w-3.5 text-blue-600" />
                Target Channels ({selectedAccountIds.length} Selected)
              </label>
              {accounts.length === 0 && !loadingAccounts && (
                <Link
                  href="/dashboard/social/accounts"
                  className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Plus className="h-3 w-3" /> Connect accounts first
                </Link>
              )}
            </div>

            {loadingAccounts ? (
              <div className="text-xs text-slate-400 py-2">Loading channels...</div>
            ) : accounts.length === 0 ? (
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
                <span>No social accounts connected yet.</span>
                <Link
                  href="/dashboard/social/accounts"
                  className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-700 text-white font-medium"
                >
                  Connect via OAuth
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {accounts.map((acc) => {
                  const comingSoon = isProviderComingSoon(acc.provider);
                  const isSelected = !comingSoon && selectedAccountIds.includes(acc.id);
                  return (
                    <button
                      type="button"
                      key={acc.id}
                      disabled={comingSoon}
                      onClick={() => toggleAccount(acc.id)}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-left transition-all ${
                        comingSoon
                          ? "bg-slate-50 border-slate-200 text-slate-400 opacity-70 cursor-not-allowed"
                          : isSelected
                          ? "bg-blue-50/80 border-blue-400 text-blue-950 shadow-xs cursor-pointer"
                          : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer"
                      }`}
                    >
                      <div className="p-1 rounded-md bg-white border border-slate-200 shrink-0">
                        {renderOfficialLogo(acc.provider, "h-4 w-4")}
                      </div>
                      <div className="truncate flex-1">
                        <div className="text-[11px] font-semibold truncate leading-tight">
                          {acc.name}
                        </div>
                        <div className="text-[9px] text-slate-400 truncate uppercase">
                          {comingSoon ? `${acc.provider} • Coming Soon` : acc.provider}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Content Editor with Channel Tabs */}
          <div className="p-4.5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3">
            {/* Caption Mode: Universal Button + Channel Dropdown */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {/* Universal Caption Tab */}
                <button
                  type="button"
                  onClick={() => setActiveTab("universal")}
                  className={`px-3 py-1.5 rounded-lg text-xs transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeTab === "universal"
                      ? "bg-blue-50 text-blue-700 border border-blue-200 font-semibold shadow-xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 bg-white"
                  }`}
                >
                  <span>Universal Caption</span>
                  {activeTab === "universal" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                  )}
                </button>

                {/* Dropdown for specific channels */}
                {selectedAccounts.length > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-xs font-medium">or</span>
                    <div className="relative">
                      <select
                        value={activeTab === "universal" ? "" : activeTab}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val || val === "universal") {
                            setActiveTab("universal");
                          } else {
                            setActiveTab(val);
                            const acc = accounts.find((a) => a.id === val);
                            if (acc) setPreviewNetwork(acc.provider);
                          }
                        }}
                        className={`appearance-none rounded-lg pl-3 pr-8 py-1.5 text-xs font-medium cursor-pointer transition-all shadow-xs focus:outline-hidden focus:ring-1 focus:ring-blue-500 border ${
                          activeTab !== "universal"
                            ? "border-blue-400 bg-blue-50 text-blue-900 font-semibold"
                            : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <option value="">Customize for channel...</option>
                        {selectedAccounts.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.provider}: {acc.name} {customContentMap[acc.id] ? "✓ (Customized)" : ""}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                    </div>

                    {/* Active Channel Indicator Pill */}
                    {activeTab !== "universal" && (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-100/70 border border-blue-200 text-blue-800 text-[11px] font-semibold">
                        {renderOfficialLogo(
                          accounts.find((a) => a.id === activeTab)?.provider || "LINKEDIN",
                          "h-3.5 w-3.5"
                        )}
                        <span className="max-w-[140px] truncate">
                          {accounts.find((a) => a.id === activeTab)?.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("universal")}
                          className="ml-1 text-blue-600 hover:text-blue-900 hover:bg-blue-200/60 rounded p-0.5 cursor-pointer"
                          title="Back to Universal Caption"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="text-[11px] text-slate-500 font-mono shrink-0 pl-2">
                {activeContent.length} chars
              </div>
            </div>

            {/* Caption Textarea */}
            <div className="space-y-1.5">
              <textarea
                rows={5}
                value={
                  activeTab === "universal"
                    ? universalContent
                    : customContentMap[activeTab] || ""
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (activeTab === "universal") {
                    setUniversalContent(val);
                  } else {
                    setCustomContentMap({ ...customContentMap, [activeTab]: val });
                  }
                }}
                placeholder={
                  activeTab === "universal"
                    ? "Write your main message here... This text will be shared across all selected channels unless customized."
                    : `Customize caption specifically for this channel... (leave blank to use Universal)`
                }
                className="w-full bg-white border border-slate-300 rounded-xl p-3.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-sans leading-relaxed resize-none shadow-xs"
              />

              {activeTab !== "universal" && !customContentMap[activeTab] && (
                <p className="text-[11px] text-slate-500 italic">
                  Currently inheriting from Universal Caption. Type above to override specifically for this channel.
                </p>
              )}
            </div>

            {/* AI Suggestions / Hashtags */}
            <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-slate-500 flex items-center gap-1 mr-1">
                <Sparkles className="h-3 w-3 text-amber-500" /> AI Suggestions:
              </span>
              {[
                "#MarketingAutomation",
                "#NexaReach",
                "#GrowthEngine",
                "#B2BSaaS",
                "#DigitalMarketing",
              ].map((tag) => (
                <button
                  type="button"
                  key={tag}
                  onClick={() => {
                    const addition = ` ${tag}`;
                    if (activeTab === "universal") {
                      setUniversalContent((prev) => prev + addition);
                    } else {
                      setCustomContentMap((prev) => ({
                        ...prev,
                        [activeTab]: (prev[activeTab] || universalContent) + addition,
                      }));
                    }
                  }}
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 text-blue-700 font-medium transition-colors cursor-pointer"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Media Attachments */}
          <div className="p-4.5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5 text-indigo-600" />
              Media Attachments ({mediaUrls.length})
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="url"
                value={newMediaInput}
                onChange={(e) => setNewMediaInput(e.target.value)}
                placeholder="Paste public HTTPS image URL (https://...)"
                className="flex-1 min-w-[180px] bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 shadow-xs"
              />
              <button
                type="button"
                onClick={handleAddMedia}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-xs cursor-pointer"
              >
                Add URL
              </button>
              <label className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 shadow-xs cursor-pointer">
                <span>{uploadingMedia ? "Uploading..." : "Upload Image"}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingMedia}
                  onChange={handleUploadImageFile}
                  className="hidden"
                />
              </label>
            </div>

            {mediaUrls.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 pt-1">
                {mediaUrls.map((url, i) => (
                  <div
                    key={i}
                    className="relative group rounded-lg overflow-hidden border border-slate-200 bg-slate-50 aspect-video shadow-xs"
                  >
                    <img src={url} alt={`attachment-${i}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveMedia(i)}
                      className="absolute top-1 right-1 p-1 rounded-md bg-slate-900/80 text-white hover:text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 4. Scheduling Options */}
          <div className="p-4.5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-teal-600" />
                Schedule & Approvals
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={isScheduleMode}
                  onChange={(e) => setIsScheduleMode(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Schedule for later</span>
              </label>
            </div>

            {isScheduleMode && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Publish Date</label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">Time (UTC)</label>
                  <input
                    type="time"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            <div className="pt-1 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              <span>Complies with official platform API rate limits & content guidelines.</span>
            </div>
          </div>

          {/* 5. Bottom Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmit("draft")}
              className="px-4 py-2.5 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              Save as Draft
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmit("approval")}
                className="px-4 py-2.5 rounded-lg text-xs font-semibold border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                Submit for Approval
              </button>

              {isScheduleMode ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmit("schedule")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Calendar className="h-4 w-4" />
                  <span>{submitting ? "Scheduling..." : "Schedule Post"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmit("publish")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xs shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? "Publishing..." : "Publish Now"}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Realistic Live Network Preview Panel */}
        <div className="lg:col-span-5 sticky top-6 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Header / Network Preview Switcher */}
            <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                <Eye className="h-4 w-4 text-blue-600" />
                <span>Live Feed Preview</span>
              </div>

              {/* Preview Network Selector with Official Logos */}
              <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-slate-200 shadow-2xs">
                {(["FACEBOOK", "INSTAGRAM", "LINKEDIN", "TWITTER"] as const).map((net) => {
                  const comingSoon = isProviderComingSoon(net);
                  return (
                    <button
                      key={net}
                      type="button"
                      disabled={comingSoon}
                      onClick={() => {
                        if (!comingSoon) setPreviewNetwork(net);
                      }}
                      className={`p-1.5 rounded transition-all ${
                        comingSoon
                          ? "opacity-40 cursor-not-allowed"
                          : previewNetwork === net
                          ? "bg-blue-50 border border-blue-200 shadow-2xs cursor-pointer"
                          : "hover:bg-slate-50 cursor-pointer"
                      }`}
                      title={comingSoon ? `${net} (Coming Soon)` : net}
                    >
                      {renderOfficialLogo(net, "h-4 w-4")}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Character & Format Alert Banner */}
            <div
              className={`px-4 py-2 text-[11px] border-b flex items-center justify-between ${
                isOverLimit
                  ? "bg-rose-50 text-rose-700 border-rose-200"
                  : "bg-white text-slate-500 border-slate-100"
              }`}
            >
              <span>
                {previewNetwork}: {charCount} / {rules.maxCharacters.toLocaleString()} characters
              </span>
              {isOverLimit && <span className="font-semibold text-rose-600">Limit Exceeded!</span>}
            </div>

            {/* Simulated Feed Viewport */}
            <div className="p-4 bg-slate-50/70 min-h-[380px] flex items-center justify-center">
              {/* 1. X / TWITTER PREVIEW */}
              {previewNetwork === "TWITTER" && (
                <div className="w-full bg-black border border-neutral-800 rounded-2xl p-4 text-white font-sans text-xs shadow-xl">
                  <div className="flex items-start gap-3">
                    <img
                      src={activePreviewAccount.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}
                      alt="avatar"
                      className="h-10 w-10 rounded-full object-cover ring-1 ring-neutral-700"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 leading-tight">
                        <span className="font-bold text-slate-100 truncate">
                          {activePreviewAccount.name}
                        </span>
                        <span className="h-3.5 w-3.5 rounded-full bg-sky-500 text-[9px] flex items-center justify-center text-black font-bold">
                          ✓
                        </span>
                        <span className="text-neutral-400 truncate">
                          {activePreviewAccount.handle || "@user"}
                        </span>
                        <span className="text-neutral-500">·</span>
                        <span className="text-neutral-500">Just now</span>
                      </div>

                      <div className="mt-2 text-slate-200 whitespace-pre-line leading-relaxed text-xs">
                        {previewContent || (
                          <span className="text-neutral-500 italic">Start typing your post...</span>
                        )}
                      </div>

                      {mediaUrls.length > 0 && (
                        <div className="mt-3 rounded-xl overflow-hidden border border-neutral-800">
                          <img
                            src={mediaUrls[0]}
                            alt="tweet media"
                            className="w-full max-h-60 object-cover"
                          />
                        </div>
                      )}

                      <div className="mt-3 pt-2 flex items-center justify-between text-neutral-400 max-w-xs text-[11px]">
                        <span className="flex items-center gap-1.5 hover:text-sky-400 cursor-pointer">
                          <MessageCircle className="h-3.5 w-3.5" /> 24
                        </span>
                        <span className="flex items-center gap-1.5 hover:text-emerald-400 cursor-pointer">
                          <Repeat2 className="h-3.5 w-3.5" /> 18
                        </span>
                        <span className="flex items-center gap-1.5 hover:text-rose-400 cursor-pointer">
                          <Heart className="h-3.5 w-3.5" /> 142
                        </span>
                        <span className="flex items-center gap-1.5 hover:text-sky-400 cursor-pointer">
                          <Bookmark className="h-3.5 w-3.5" /> 12
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. LINKEDIN PREVIEW */}
              {previewNetwork === "LINKEDIN" && (
                <div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden text-slate-900 font-sans text-xs shadow-md">
                  <div className="p-3.5 flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={activePreviewAccount.avatarUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150"}
                        alt="linkedin-author"
                        className="h-10 w-10 rounded-full object-cover border border-slate-200"
                      />
                      <div>
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{activePreviewAccount.name}</span>
                          <span className="text-[10px] text-slate-500 font-normal">• 1st</span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Marketing Platform & Growth Engine
                        </div>
                        <div className="text-[9px] text-slate-400 flex items-center gap-1">
                          Just now • 🌐
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3 text-slate-800 whitespace-pre-line leading-relaxed text-xs">
                    {previewContent || (
                      <span className="text-slate-400 italic">Start typing your post...</span>
                    )}
                  </div>

                  {mediaUrls.length > 0 && (
                    <div className="border-t border-b border-slate-100 bg-slate-50">
                      <img
                        src={mediaUrls[0]}
                        alt="linkedin media"
                        className="w-full max-h-64 object-cover"
                      />
                    </div>
                  )}

                  <div className="p-2.5 border-t border-slate-100 flex items-center justify-between text-slate-600 text-[11px] font-medium">
                    <button type="button" className="flex items-center gap-1 hover:text-blue-600 cursor-pointer">
                      <ThumbsUp className="h-3.5 w-3.5 text-blue-600" /> Like
                    </button>
                    <button type="button" className="flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                      <MessageSquare className="h-3.5 w-3.5" /> Comment
                    </button>
                    <button type="button" className="flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                      <Repeat2 className="h-3.5 w-3.5" /> Repost
                    </button>
                    <button type="button" className="flex items-center gap-1 hover:text-slate-900 cursor-pointer">
                      <SendHorizontal className="h-3.5 w-3.5" /> Send
                    </button>
                  </div>
                </div>
              )}

              {/* 3. INSTAGRAM PREVIEW */}
              {previewNetwork === "INSTAGRAM" && (
                <div className="w-full max-w-xs bg-white border border-slate-200 rounded-2xl overflow-hidden text-slate-900 font-sans text-xs shadow-xl">
                  <div className="p-3 flex items-center justify-between border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="p-0.5 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600">
                        <img
                          src={activePreviewAccount.avatarUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"}
                          alt="ig-avatar"
                          className="h-7 w-7 rounded-full object-cover ring-1 ring-white"
                        />
                      </div>
                      <span className="font-semibold text-xs tracking-tight text-slate-900">
                        {activePreviewAccount.handle?.replace(/^@/, "") || "nexareach"}
                      </span>
                    </div>
                    <span className="text-slate-400 font-bold tracking-widest text-xs">•••</span>
                  </div>

                  <div className="aspect-square bg-slate-100 flex items-center justify-center">
                    {mediaUrls.length > 0 ? (
                      <img
                        src={mediaUrls[0]}
                        alt="ig photo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-4 text-slate-400 text-xs">
                        <ImageIcon className="h-8 w-8 mx-auto mb-1 opacity-40 text-slate-500" />
                        Instagram requires an image or video attachment
                      </div>
                    )}
                  </div>

                  <div className="p-3 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 text-slate-800">
                        <Heart className="h-4 w-4 cursor-pointer hover:text-rose-500" />
                        <MessageCircle className="h-4 w-4 cursor-pointer hover:text-slate-600" />
                        <SendHorizontal className="h-4 w-4 cursor-pointer hover:text-slate-600" />
                      </div>
                      <Bookmark className="h-4 w-4 text-slate-800 cursor-pointer" />
                    </div>

                    <div className="text-[11px] font-semibold text-slate-900">324 likes</div>

                    <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                      <span className="font-semibold text-slate-900 mr-1.5">
                        {activePreviewAccount.handle?.replace(/^@/, "") || "nexareach"}
                      </span>
                      {previewContent || "Your caption goes here..."}
                    </div>

                    <div className="text-[10px] text-slate-400 uppercase tracking-wider pt-0.5">
                      2 hours ago
                    </div>
                  </div>
                </div>
              )}

              {/* 4. FACEBOOK PREVIEW */}
              {previewNetwork === "FACEBOOK" && (
                <div className="w-full bg-white border border-slate-200 rounded-xl overflow-hidden text-slate-900 font-sans text-xs shadow-md">
                  <div className="p-3.5 flex items-center gap-2.5">
                    <img
                      src={activePreviewAccount.avatarUrl || "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150"}
                      alt="fb-avatar"
                      className="h-10 w-10 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <div className="font-semibold text-slate-900 text-xs">
                        {activePreviewAccount.name}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        Just now • 🌐
                      </div>
                    </div>
                  </div>

                  <div className="px-3.5 pb-3 text-slate-800 whitespace-pre-line leading-relaxed text-xs">
                    {previewContent || (
                      <span className="text-slate-400 italic">Start typing your post...</span>
                    )}
                  </div>

                  {mediaUrls.length > 0 && (
                    <div className="bg-slate-50 border-t border-b border-slate-100">
                      <img
                        src={mediaUrls[0]}
                        alt="fb media"
                        className="w-full max-h-64 object-cover"
                      />
                    </div>
                  )}

                  <div className="p-2 border-t border-slate-100 flex items-center justify-around text-slate-600 text-xs font-semibold">
                    <button type="button" className="flex items-center gap-1.5 hover:text-blue-600 cursor-pointer">
                      <ThumbsUp className="h-4 w-4" /> Like
                    </button>
                    <button type="button" className="flex items-center gap-1.5 hover:text-slate-900 cursor-pointer">
                      <MessageSquare className="h-4 w-4" /> Comment
                    </button>
                    <button type="button" className="flex items-center gap-1.5 hover:text-slate-900 cursor-pointer">
                      <Share className="h-4 w-4" /> Share
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
