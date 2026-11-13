"use client";

import { useState } from "react";
import { X, UserPlus, Loader2, CheckCircle2 } from "lucide-react";
import type { ContactListSummary } from "@/lib/types/contacts";

interface AddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  lists: ContactListSummary[];
  onSuccess: () => void;
}

export function AddContactModal({ isOpen, onClose, lists, onSuccess }: AddContactModalProps) {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState("PENDING");
  const [smsConsent, setSmsConsent] = useState("OPTED_IN");
  const [selectedListIds, setSelectedListIds] = useState<string[]>([]);
  const [showNewSegmentInput, setShowNewSegmentInput] = useState(false);
  const [newSegmentName, setNewSegmentName] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const tags = tagInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      let finalTargetListIds = [...selectedListIds];

      // If user typed a new segment name inline
      if (showNewSegmentInput && newSegmentName.trim()) {
        const createRes = await fetch("/api/dashboard/lists", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newSegmentName.trim() }),
        });
        const createData = await createRes.json();
        if (createRes.ok && createData.list?.id) {
          finalTargetListIds.push(createData.list.id);
        }
      }

      const res = await fetch("/api/dashboard/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          firstName: firstName || undefined,
          lastName: lastName || undefined,
          phone: phone || undefined,
          smsConsent,
          smsConsentSource: "MANUAL",
          company: company || undefined,
          jobTitle: jobTitle || undefined,
          tags,
          subscriptionStatus,
          notes: notes || undefined,
          listIds: Array.from(new Set(finalTargetListIds)),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create contact");
      }

      onSuccess();
      onClose();
      // Reset form
      setEmail("");
      setFirstName("");
      setLastName("");
      setPhone("");
      setCompany("");
      setJobTitle("");
      setTagInput("");
      setNotes("");
      setSelectedListIds([]);
      setNewSegmentName("");
      setShowNewSegmentInput(false);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const toggleListSelection = (id: string) => {
    setSelectedListIds((prev) =>
      prev.includes(id) ? prev.filter((l) => l !== id) : [...prev, id]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Add New Contact</h3>
              <p className="text-[11px] text-slate-500">Create a contact record in your workspace</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="lead@company.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">First Name</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Jane"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Last Name</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Doe"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 555-0192"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Company</label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Corp"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Job Title</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                placeholder="VP of Growth"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700">Email Consent</label>
              <select
                value={subscriptionStatus}
                onChange={(e) => setSubscriptionStatus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white cursor-pointer font-medium"
              >
                <option value="PENDING">Pending (Default)</option>
                <option value="SUBSCRIBED">Subscribed (Opt-In)</option>
                <option value="UNSUBSCRIBED">Unsubscribed</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
              <span>SMS &amp; RCS Broadcast Consent</span>
              <span className="text-[10px] text-blue-600 font-medium">Telecom Compliance</span>
            </label>
            <select
              value={smsConsent}
              onChange={(e) => setSmsConsent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white cursor-pointer font-medium"
            >
              <option value="OPTED_IN">Opted In (Verified Express Opt-In — Ready for SMS &amp; RCS)</option>
              <option value="PENDING">Pending (Needs opt-in verification)</option>
              <option value="OPTED_OUT">Opted Out (Do not message via SMS/RCS)</option>
            </select>
            <span className="text-[10px] text-slate-400 block">
              Required for Fast2SMS carrier delivery and TCPA compliance.
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Tags (Comma-separated)</label>
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              placeholder="enterprise, inbound, webinar-2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Audience Segment / Playlist (Optional)
              </label>
              <span className="text-[10px] text-slate-400">
                {selectedListIds.length === 0 && !newSegmentName.trim()
                  ? "Default: All Contacts"
                  : `${selectedListIds.length + (newSegmentName.trim() ? 1 : 0)} selected`}
              </span>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              {lists.length > 0 ? (
                <div className="max-h-28 overflow-y-auto space-y-1.5 divide-y divide-slate-100/80">
                  {lists.map((l) => (
                    <label key={l.id} className="flex items-center justify-between text-xs text-slate-700 cursor-pointer pt-1 first:pt-0">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedListIds.includes(l.id)}
                          onChange={() => toggleListSelection(l.id)}
                          className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 accent-blue-600"
                        />
                        <span className="font-medium text-slate-800">{l.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">{l.contactCount} contacts</span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">
                  No segments created yet. Contacts will be in the workspace Default audience.
                </p>
              )}

              {/* Inline Quick Create Segment */}
              <div className="pt-2 border-t border-slate-200/80">
                {!showNewSegmentInput ? (
                  <button
                    type="button"
                    onClick={() => setShowNewSegmentInput(true)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    + Quick Create New Segment / Playlist
                  </button>
                ) : (
                  <div className="space-y-1.5 animate-in fade-in duration-150">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-indigo-700">New Segment Name</span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowNewSegmentInput(false);
                          setNewSegmentName("");
                        }}
                        className="text-[10px] text-slate-400 hover:text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                    <input
                      type="text"
                      value={newSegmentName}
                      onChange={(e) => setNewSegmentName(e.target.value)}
                      placeholder="e.g. Product B Beta Users, Q4 Attendees"
                      className="w-full px-3 py-1.5 bg-white border border-indigo-300 rounded-lg text-xs text-slate-900 focus:outline-hidden focus:border-indigo-500 font-medium"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Internal Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Met at SaaS summit..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-900 focus:outline-hidden focus:border-blue-500 focus:bg-white resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white shadow-xs transition-colors disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Create Contact</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
