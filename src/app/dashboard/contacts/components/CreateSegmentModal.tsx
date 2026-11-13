"use client";

import { useState } from "react";
import { X, Layers, Plus, Loader2, AlertCircle, Sparkles, FolderPlus } from "lucide-react";

interface CreateSegmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (createdId?: string) => void;
}

export function CreateSegmentModal({ isOpen, onClose, onSuccess }: CreateSegmentModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [segmentType, setSegmentType] = useState<"list" | "dynamic">("list");
  const [targetTag, setTargetTag] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setError(null);

    try {
      if (segmentType === "list") {
        // Create static playlist / list
        const res = await fetch("/api/dashboard/lists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim() || undefined,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to create segment / list");
        }

        setName("");
        setDescription("");
        onSuccess(data.list?.id);
        onClose();
      } else {
        // Create dynamic segment with rule
        const conditions = {
          matchType: "AND" as const,
          conditions: [
            {
              field: "verificationStatus" as const,
              operator: "equals" as const,
              value: "VALID",
            },
            ...(targetTag.trim()
              ? [
                  {
                    field: "tag" as const,
                    operator: "equals" as const,
                    value: targetTag.trim(),
                  },
                ]
              : []),
          ],
        };

        const res = await fetch("/api/dashboard/segments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            description: description.trim() || undefined,
            conditions,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to create dynamic segment");
        }

        setName("");
        setDescription("");
        setTargetTag("");
        onSuccess(data.segment?.id);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || "Failed to create segment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden text-slate-900 space-y-4 p-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-200 flex items-center justify-center text-blue-600">
              <FolderPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Create Audience Segment</h2>
              <p className="text-xs text-slate-500">Group contacts like a playlist for targeted broadcasts</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Segment Type Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Segment Type</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSegmentType("list")}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  segmentType === "list"
                    ? "border-blue-600 bg-blue-50/70 text-blue-900 ring-1 ring-blue-600/20"
                    : "border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-slate-700"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span className="text-xs font-bold">Standard Playlist</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Static list for manual & CSV assignment</p>
              </button>

              <button
                type="button"
                onClick={() => setSegmentType("dynamic")}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  segmentType === "dynamic"
                    ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 ring-1 ring-indigo-600/20"
                    : "border-slate-200 bg-slate-50 hover:bg-slate-100/70 text-slate-700"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="text-xs font-bold">Smart Dynamic</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5">Auto-matches valid & tagged contacts</p>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Segment / Playlist Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Product A Leads, Enterprise VIPs, Q4 Attendees"
              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 shadow-2xs font-medium"
            />
          </div>

          {segmentType === "dynamic" && (
            <div className="space-y-1.5 animate-in fade-in duration-150">
              <label className="block text-xs font-semibold text-slate-700">Filter by Tag (Optional)</label>
              <input
                type="text"
                value={targetTag}
                onChange={(e) => setTargetTag(e.target.value)}
                placeholder="e.g. product-alpha, webinar, inbound"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-500 shadow-2xs font-medium"
              />
              <p className="text-[10px] text-slate-500">Automatically includes verified contacts with this tag.</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Target audience interested in our flagship AI product features"
              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-blue-500 resize-none shadow-2xs"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Segment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
