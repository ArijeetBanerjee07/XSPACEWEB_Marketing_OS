"use client";

import { useEffect, useState, useMemo } from "react";
import {
  MessageSquare,
  Send,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Sparkles,
  CheckCheck,
  ShieldCheck,
  Clock,
  Layers,
  ChevronRight,
  TrendingUp,
  CreditCard,
  Users,
  Search,
  ExternalLink,
  Trash2,
  Edit3,
  RotateCcw,
  FileText,
} from "lucide-react";

interface WhatsAppAccount {
  id: string;
  phoneNumber: string;
  senderName: string | null;
  provider: string;
  status: string;
}

interface WhatsAppTemplate {
  id: string;
  name: string;
  category: string;
  fast2smsId: number | null;
  body: string;
  sampleValues: string[];
  status: string;
}

interface WhatsAppCampaign {
  id: string;
  name: string;
  status: string;
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  failedCount: number;
  createdAt: string;
  sentAt: string | null;
  account?: WhatsAppAccount | null;
  template?: WhatsAppTemplate | null;
}

interface OverviewData {
  wallet: {
    balance: string;
    smsCount: number;
    isConnected: boolean;
  };
  stats: {
    accounts: number;
    templates: number;
    campaigns: number;
    messagesSent: number;
    deliveredMessages: number;
    deliveryRate: number;
  };
}

interface ContactItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  company: string | null;
}

const VARIABLE_LABELS_MAP: Record<string, string[]> = {
  event_invitation: ["Attendee Name", "Topic / Masterclass", "Date & Time", "Registration Link"],
  welcome_offer: ["Customer Name", "Discount Offer", "Website URL"],
  campaign_alert: ["Team / Manager", "Campaign Name", "Delivery Rate %"],
  urgent_otp_auth: ["Security OTP Code"],
};

function getVariableLabel(templateName: string, idx: number, body?: string): string {
  const custom = VARIABLE_LABELS_MAP[templateName];
  if (custom && custom[idx]) {
    return custom[idx];
  }
  return `Parameter {{${idx + 1}}}`;
}

export default function WhatsAppMarketingPage() {
  const [activeTab, setActiveTab] = useState<"campaigns" | "templates" | "quick-send" | "senders">("campaigns");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [campaigns, setCampaigns] = useState<WhatsAppCampaign[]>([]);
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Quick Send Form & Live Phone In-Canvas Editor State
  const [quickPhone, setQuickPhone] = useState("");
  const [quickSelectedTemplateId, setQuickSelectedTemplateId] = useState("");
  const [quickVariables, setQuickVariables] = useState<string[]>([]);
  const [quickCustomMessage, setQuickCustomMessage] = useState("");
  const [phoneMessageText, setPhoneMessageText] = useState("");
  const [isCustomPhoneEdit, setIsCustomPhoneEdit] = useState(false);
  const [sendingQuick, setSendingQuick] = useState(false);

  // Create Template Modal State
  const [createTemplateModalOpen, setCreateTemplateModalOpen] = useState(false);
  const [newTmplName, setNewTmplName] = useState("");
  const [newTmplCategory, setNewTmplCategory] = useState("MARKETING");
  const [newTmplFast2smsId, setNewTmplFast2smsId] = useState("");
  const [newTmplBody, setNewTmplBody] = useState("");
  const [newTmplVariables, setNewTmplVariables] = useState<{ label: string; sample: string }[]>([]);
  const [savingTemplate, setSavingTemplate] = useState(false);

  // New Campaign Modal State
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [campName, setCampName] = useState("");
  const [campTemplateId, setCampTemplateId] = useState("");
  const [campAudienceMode, setCampAudienceMode] = useState<"contacts" | "manual">("contacts");
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [campRecipientsText, setCampRecipientsText] = useState("");
  const [campVariablesText, setCampVariablesText] = useState("");

  // Add Contact Modal State & Search
  const [addContactModalOpen, setAddContactModalOpen] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newContactCompany, setNewContactCompany] = useState("");
  const [addingContact, setAddingContact] = useState(false);
  const [contactSearchText, setContactSearchText] = useState("");

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 4500);
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ovRes, campRes, tmplRes, accRes, contRes] = await Promise.all([
        fetch("/api/dashboard/whatsapp/overview"),
        fetch("/api/dashboard/whatsapp/campaigns"),
        fetch("/api/dashboard/whatsapp/templates"),
        fetch("/api/dashboard/whatsapp/accounts"),
        fetch("/api/dashboard/whatsapp/contacts"),
      ]);

      const [ovJson, campJson, tmplJson, accJson, contJson] = await Promise.all([
        ovRes.json(),
        campRes.json(),
        tmplRes.json(),
        accRes.json(),
        contRes.json(),
      ]);

      if (contRes.ok && contJson.data) {
        setContacts(contJson.data);
        setSelectedContactIds(contJson.data.map((c: ContactItem) => c.id));
      }

      if (ovRes.ok) setOverview(ovJson);
      if (campRes.ok) setCampaigns(campJson.data || []);

      let currentTemplates = tmplJson.data || [];
      let currentAccounts = accJson.data || [];

      // Auto-sync approved templates if not initialized yet
      if (currentTemplates.length === 0) {
        await fetch("/api/dashboard/whatsapp/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "seed_defaults" }),
        });
        const refTmpl = await fetch("/api/dashboard/whatsapp/templates").then((r) => r.json());
        currentTemplates = refTmpl.data || [];
      }

      setTemplates(currentTemplates);
      setAccounts(currentAccounts);
      if (currentTemplates.length > 0 && !quickSelectedTemplateId) {
        setQuickSelectedTemplateId(currentTemplates[0].id);
        setQuickVariables(currentTemplates[0].sampleValues || []);
      }
    } catch {
      showNotice("error", "Failed to load WhatsApp data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSeedDefaults = async () => {
    try {
      setActionLoading(true);
      await Promise.all([
        fetch("/api/dashboard/whatsapp/accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "seed_defaults" }),
        }),
        fetch("/api/dashboard/whatsapp/templates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "seed_defaults" }),
        }),
      ]);
      showNotice("success", "Official WhatsApp channel and verified marketing templates loaded!");
      await fetchData();
    } catch {
      showNotice("error", "Error initializing defaults.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleQuickSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPhone) {
      showNotice("error", "Please enter a recipient mobile number.");
      return;
    }

    try {
      setSendingQuick(true);
      const res = await fetch("/api/dashboard/whatsapp/send-quick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: quickPhone,
          templateId: isCustomPhoneEdit ? undefined : (quickSelectedTemplateId || undefined),
          variables: quickVariables,
          message: phoneMessageText || quickCustomMessage,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        if (json.simulated) {
          showNotice(
            "success",
            `WhatsApp message simulated for ${quickPhone}. (Note: Fast2SMS sender +918337070403 is Pending approval on Fast2SMS)`
          );
        } else {
          showNotice("success", `WhatsApp message dispatched live to ${quickPhone}!`);
        }
        setQuickPhone("");
        fetchData();
      } else {
        showNotice("error", json.error || "Failed to dispatch WhatsApp message.");
      }
    } catch {
      showNotice("error", "Network error during dispatch.");
    } finally {
      setSendingQuick(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTmplName.trim() || !newTmplBody.trim()) {
      showNotice("error", "Template name and message body are required.");
      return;
    }

    try {
      setSavingTemplate(true);
      const formattedName = newTmplName.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
      const res = await fetch("/api/dashboard/whatsapp/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formattedName,
          category: newTmplCategory,
          body: newTmplBody.trim(),
          fast2smsId: newTmplFast2smsId.trim() ? parseInt(newTmplFast2smsId.trim(), 10) : null,
          sampleValues: newTmplVariables.map((v) => v.sample.trim()),
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save template");
      }

      showNotice("success", `Template "${formattedName}" registered and ready to use!`);
      setCreateTemplateModalOpen(false);
      setNewTmplName("");
      setNewTmplBody("");
      setNewTmplFast2smsId("");
      setNewTmplVariables([]);

      await fetchData();
      if (json.data?.id) {
        setQuickSelectedTemplateId(json.data.id);
        setQuickVariables(json.data.sampleValues || []);
        setIsCustomPhoneEdit(false);
      }
    } catch (err: any) {
      showNotice("error", err.message || "Failed to create template");
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete template "${name}"?`)) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/dashboard/whatsapp/templates?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete template");
      showNotice("success", `Template "${name}" deleted.`);
      fetchData();
    } catch (err: any) {
      showNotice("error", err.message || "Failed to delete template");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    let recipientList: string[] = [];

    if (campAudienceMode === "contacts") {
      const selected = contacts.filter((c) => selectedContactIds.includes(c.id));
      recipientList = selected
        .map((c) => c.phone.trim())
        .filter((n) => n.replace(/\D/g, "").length >= 10);

      if (recipientList.length === 0) {
        showNotice("error", "Please select at least one contact with a valid phone number.");
        return;
      }
    } else {
      recipientList = campRecipientsText
        .split(/[\n,]+/)
        .map((n) => n.trim())
        .filter((n) => n.length >= 10);

      if (recipientList.length === 0) {
        showNotice("error", "Please enter at least one valid recipient phone number.");
        return;
      }
    }

    const varList = campVariablesText
      .split("|")
      .map((v) => v.trim())
      .filter(Boolean);

    try {
      setActionLoading(true);
      const res = await fetch("/api/dashboard/whatsapp/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: campName,
          templateId: campTemplateId || undefined,
          recipients: recipientList,
          variables: varList,
          sendNow: true,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        showNotice("success", `Campaign "${campName}" broadcast dispatched to ${recipientList.length} numbers!`);
        setCampaignModalOpen(false);
        setCampName("");
        setCampRecipientsText("");
        setCampVariablesText("");
        fetchData();
      } else {
        showNotice("error", json.error || "Failed to launch campaign.");
      }
    } catch {
      showNotice("error", "Error creating campaign.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactPhone.trim()) return;
    try {
      setAddingContact(true);
      const res = await fetch("/api/dashboard/whatsapp/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newContactName.trim() || undefined,
          phone: newContactPhone.trim(),
          email: newContactEmail.trim() || undefined,
          company: newContactCompany.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add contact");
      showNotice(
        "success",
        `Contact "${data.data.name}" added to WhatsApp audience and Contacts directory!`
      );
      setAddContactModalOpen(false);
      setNewContactName("");
      setNewContactPhone("");
      setNewContactEmail("");
      setNewContactCompany("");
      fetchData();
    } catch (err: any) {
      showNotice("error", err.message || "Failed to add contact");
    } finally {
      setAddingContact(false);
    }
  };

  const handleDeleteContact = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to remove "${name}" from your WhatsApp audience?`)) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/dashboard/whatsapp/contacts?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove contact");
      showNotice("success", `Contact "${name}" removed.`);
      fetchData();
    } catch (err: any) {
      showNotice("error", err.message || "Failed to remove contact");
    } finally {
      setActionLoading(false);
    }
  };

  const handleQuickSendToContact = (contact: ContactItem) => {
    setQuickPhone(contact.phone.replace(/\D/g, "").slice(-10));
    if (templates.length > 0) {
      const active = templates.find((t) => t.id === quickSelectedTemplateId) || templates[0];
      const updated = [...(active.sampleValues || [])];
      if (updated.length > 0) updated[0] = contact.name;
      setQuickVariables(updated);
    }
    setActiveTab("quick-send");
  };

  const filteredContacts = useMemo(() => {
    if (!contactSearchText.trim()) return contacts;
    const q = contactSearchText.toLowerCase();
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email && c.email.toLowerCase().includes(q)) ||
        (c.company && c.company.toLowerCase().includes(q))
    );
  }, [contacts, contactSearchText]);

  // Preview formatted message for simulator
  const activeTemplate = useMemo(() => {
    return templates.find((t) => t.id === quickSelectedTemplateId) || templates[0];
  }, [templates, quickSelectedTemplateId]);

  const computedTemplateBody = useMemo(() => {
    if (!activeTemplate) return quickCustomMessage || "Your message preview will appear here.";
    let body = activeTemplate.body;
    quickVariables.forEach((val, idx) => {
      const placeholder = `{{${idx + 1}}}`;
      body = body.split(placeholder).join(val || `[Var ${idx + 1}]`);
    });
    return body;
  }, [activeTemplate, quickVariables, quickCustomMessage]);

  // Keep in-phone message text synced with template unless user chooses to manually edit
  useEffect(() => {
    if (!isCustomPhoneEdit) {
      setPhoneMessageText(computedTemplateBody);
    }
  }, [computedTemplateBody, isCustomPhoneEdit]);

  // Automatically detect variables when creating a new template
  useEffect(() => {
    const matches = newTmplBody.match(/\{\{(\d+)\}\}/g) || [];
    const uniqueNums = Array.from(
      new Set(matches.map((m) => parseInt(m.replace(/\D/g, ""), 10)))
    ).sort((a, b) => a - b);

    setNewTmplVariables((prev) => {
      return uniqueNums.map((num, i) => {
        return (
          prev[i] || {
            label:
              num === 1
                ? "Attendee / Client Name"
                : num === 2
                ? "Offer / Event Title"
                : num === 3
                ? "Date / Time / Discount"
                : `Variable {{${num}}}`,
            sample:
              num === 1
                ? "Sarah"
                : num === 2
                ? "Scaling AI Outreach"
                : num === 3
                ? "Friday 4 PM"
                : "https://xspaceweb.com",
          }
        );
      });
    });
  }, [newTmplBody]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 select-none text-slate-900">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <MessageSquare className="h-4.5 w-4.5" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">
              WhatsApp Marketing
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Official WhatsApp Cloud
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Official WhatsApp Business Platform messaging and campaign automation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {templates.length === 0 && (
            <button
              onClick={handleSeedDefaults}
              disabled={actionLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span>{actionLoading ? "Syncing..." : "One-Click Sync"}</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab("quick-send")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-xs transition-colors cursor-pointer"
          >
            <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
            <span>Quick Test Send</span>
          </button>

          <button
            onClick={() => setCampaignModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>New Broadcast</span>
          </button>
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

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Connected Numbers</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900 font-mono">
            {contacts.length}
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
            <CheckCircle2 className="h-3 w-3" /> Opted-in Audience
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Total Broadcasts</span>
            <Layers className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {overview?.stats.campaigns ?? campaigns.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Active Marketing Campaigns
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Messages Delivered</span>
            <CheckCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {overview?.stats.deliveredMessages ?? 0}
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
            <TrendingUp className="h-3 w-3" />
            <span>{overview?.stats.deliveryRate ?? 100}% Delivery Rate</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Approved Templates</span>
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {templates.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Meta Platform Compliant
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200 flex items-center gap-4 text-xs font-semibold">
        <button
          onClick={() => setActiveTab("campaigns")}
          className={`pb-3 border-b-2 transition-all cursor-pointer ${
            activeTab === "campaigns"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Broadcast Campaigns ({campaigns.length})
        </button>
        <button
          onClick={() => setActiveTab("templates")}
          className={`pb-3 border-b-2 transition-all cursor-pointer ${
            activeTab === "templates"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Message Templates ({templates.length})
        </button>
        <button
          onClick={() => setActiveTab("quick-send")}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "quick-send"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <span>Live WhatsApp Simulator</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-100 text-emerald-800">
            Interactive
          </span>
        </button>
        <button
          onClick={() => setActiveTab("senders")}
          className={`pb-3 border-b-2 transition-all cursor-pointer ${
            activeTab === "senders"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          Connected Numbers ({contacts.length})
        </button>
      </div>

      {/* Tab 1: Campaigns */}
      {activeTab === "campaigns" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Active Broadcasts & Dispatch History
            </h2>
            <button
              onClick={fetchData}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-emerald-600" : ""}`} />
            </button>
          </div>

          {campaigns.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">No WhatsApp broadcasts yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Launch a targeted WhatsApp blast to your opted-in contacts or test a single broadcast.
              </p>
              <div className="pt-2 flex items-center justify-center gap-2">
                <button
                  onClick={() => setAddContactModalOpen(true)}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Contacts</span>
                </button>
                <button
                  onClick={() => setCampaignModalOpen(true)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
                >
                  Create Broadcast
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="p-4 md:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-semibold text-slate-900">{camp.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          camp.status === "SENT"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : camp.status === "SCHEDULED"
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {camp.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>Template: {camp.template?.name || "Direct Message"}</span>
                      <span>•</span>
                      <span>Recipients: {camp.totalRecipients}</span>
                      {camp.sentAt && (
                        <>
                          <span>•</span>
                          <span>Sent: {new Date(camp.sentAt).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right text-xs">
                      <div className="font-semibold text-emerald-600 flex items-center gap-1 justify-end">
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>{camp.deliveredCount} delivered</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {camp.failedCount > 0 ? `${camp.failedCount} failed` : "0 delivery errors"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Message Templates */}
      {activeTab === "templates" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Registered WhatsApp Templates</h2>
              <p className="text-xs text-slate-500">
                Verified Meta Cloud and Fast2SMS message templates available for broadcasts and quick testing.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {templates.length === 0 && (
                <button
                  onClick={handleSeedDefaults}
                  disabled={actionLoading}
                  className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  Sync Defaults
                </button>
              )}
              <button
                onClick={() => setCreateTemplateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create New Template</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tmpl) => (
              <div
                key={tmpl.id}
                className="p-5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-3.5 hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 font-mono">
                        {tmpl.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          {tmpl.category}
                        </span>
                        {tmpl.fast2smsId && (
                          <span className="text-[11px] font-mono text-slate-500">
                            Fast2SMS ID: {tmpl.fast2smsId}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                      APPROVED
                    </span>
                  </div>

                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed font-sans">
                    {tmpl.body}
                  </div>

                  {tmpl.sampleValues.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-600 block">
                        Template Dynamic Variables:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {tmpl.sampleValues.map((val, idx) => {
                          const label = getVariableLabel(tmpl.name, idx, tmpl.body);
                          return (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 text-slate-700 text-[11px] border border-slate-200/60"
                            >
                              <strong className="text-emerald-700 font-mono font-bold">
                                {`{{${idx + 1}}}`}
                              </strong>
                              <span className="text-slate-500 font-medium">({label}):</span>
                              <span className="font-semibold text-slate-800">&quot;{val}&quot;</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setQuickSelectedTemplateId(tmpl.id);
                      setQuickVariables(tmpl.sampleValues || []);
                      setIsCustomPhoneEdit(false);
                      setActiveTab("quick-send");
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Test in Live Simulator &rarr;</span>
                  </button>

                  <button
                    onClick={() => handleDeleteTemplate(tmpl.id, tmpl.name)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Template"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Quick Send & WhatsApp Phone Simulator */}
      {activeTab === "quick-send" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Dispatch Controls */}
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Live WhatsApp Dispatcher
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Test broadcasts live or edit directly on the phone screen simulator.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateTemplateModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Template</span>
              </button>
            </div>

            {/* Gateway Status Banner explaining Pending status */}
            <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200/90 text-amber-900 text-xs space-y-1.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-semibold text-amber-950">
                  <AlertCircle className="h-4 w-4 text-amber-600 shrink-0" />
                  <span>Fast2SMS Channel: +918337070403 (Nexareach)</span>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-200/90 text-amber-900 border border-amber-300">
                  Pending Meta Approval
                </span>
              </div>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                Your sender number is currently marked <strong className="font-semibold text-amber-950">Pending</strong> on your Fast2SMS portal. Fast2SMS requires Meta approval before live messages can land on physical devices. You can test and refine all templates and custom messages using this live interactive simulator right now.
              </p>
            </div>

            <form onSubmit={handleQuickSend} className="space-y-4 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-medium text-slate-700">
                    Recipient Mobile Number (10 digits)
                  </label>
                  {contacts.length > 0 && (
                    <select
                      className="text-[11px] text-emerald-700 font-medium bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 cursor-pointer hover:bg-emerald-100 transition-colors"
                      onChange={(e) => {
                        const contact = contacts.find((c) => c.id === e.target.value);
                        if (contact) {
                          setQuickPhone(contact.phone.replace(/^\+91/, "").replace(/\D/g, ""));
                          if (quickVariables.length > 0) {
                            const updated = [...quickVariables];
                            updated[0] = contact.name;
                            setQuickVariables(updated);
                          }
                        }
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>
                        👤 Autofill from Contacts ({contacts.length})
                      </option>
                      {contacts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phone})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-medium">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={quickPhone}
                    onChange={(e) => setQuickPhone(e.target.value)}
                    className="w-full pl-12 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-medium text-slate-700">
                    Choose Approved Template
                  </label>
                  <button
                    type="button"
                    onClick={() => setCreateTemplateModalOpen(true)}
                    className="text-[11px] text-emerald-700 hover:text-emerald-800 font-medium cursor-pointer"
                  >
                    + Create New
                  </button>
                </div>
                <select
                  value={quickSelectedTemplateId}
                  onChange={(e) => {
                    setQuickSelectedTemplateId(e.target.value);
                    const selected = templates.find((t) => t.id === e.target.value);
                    if (selected) {
                      setQuickVariables(selected.sampleValues || []);
                    }
                    setIsCustomPhoneEdit(false);
                  }}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Dynamic Variables Mapping with Clear Readable Labels */}
              {quickVariables.length > 0 && (
                <div className="space-y-2.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 text-[11px] flex items-center gap-1.5">
                      <span>Template Variables (Auto-Merged)</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                        {quickVariables.length} Dynamic
                      </span>
                    </span>
                    <span className="text-[10px] text-slate-500">Live reflects in phone bubble</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {quickVariables.map((val, idx) => {
                      const varLabel = getVariableLabel(activeTemplate?.name || "", idx, activeTemplate?.body);
                      return (
                        <div key={idx} className="bg-white p-2.5 rounded-lg border border-slate-200 space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {`{{${idx + 1}}}`}
                            </span>
                            <span className="text-[11px] font-medium text-slate-700 truncate max-w-[140px]" title={varLabel}>
                              {varLabel}
                            </span>
                          </div>
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => {
                              const updated = [...quickVariables];
                              updated[idx] = e.target.value;
                              setQuickVariables(updated);
                              setIsCustomPhoneEdit(false);
                            }}
                            placeholder={`Value for ${varLabel}...`}
                            className="w-full bg-slate-50/70 border border-slate-200 rounded px-2.5 py-1 text-slate-900 text-xs focus:bg-white focus:outline-hidden focus:border-emerald-500 transition-colors"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>{isCustomPhoneEdit ? "Direct Custom Text Mode" : "Template Variables Mode"}</span>
                </span>
                <button
                  type="submit"
                  disabled={sendingQuick}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sendingQuick ? "Sending Message..." : "Send Message Now"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Authentic WhatsApp Phone Mockup Preview with Live In-Phone Editing */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-[330px] rounded-[36px] border-4 border-slate-800 bg-[#0c1317] p-2.5 shadow-2xl overflow-hidden">
              {/* Screen Top Bar */}
              <div className="h-14 bg-[#1f2c34] rounded-t-[26px] px-3 flex items-center justify-between text-white border-b border-[#2a3942]">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-xs text-white">
                    N
                  </div>
                  <div>
                    <div className="text-xs font-semibold flex items-center gap-1 text-slate-100">
                      NexaReach
                      <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                    </div>
                    <div className="text-[10px] text-emerald-400">Official Business Account</div>
                  </div>
                </div>
              </div>

              {/* Chat Canvas (WhatsApp Wallpaper pattern) */}
              <div className="min-h-[360px] bg-[#0b141a] p-3 flex flex-col justify-end space-y-2">
                <div className="text-center text-[10px] text-[#8696a0] bg-[#182229] py-0.5 px-2 rounded mx-auto">
                  Messages are end-to-end encrypted
                </div>

                {/* Incoming Message Bubble with Direct Editing */}
                <div className="relative group bg-[#005c4b] text-[#e9edef] rounded-2xl rounded-tl-xs p-3 text-xs shadow-md space-y-2 max-w-[95%] border border-[#02735e]/60 transition-all hover:border-emerald-400">
                  <div className="flex items-center justify-between pb-1 border-b border-[#02735e]/60 text-[10px]">
                    <span className="text-emerald-300 font-medium flex items-center gap-1">
                      <Edit3 className="h-3 w-3" />
                      <span>In-Phone Live Canvas</span>
                    </span>
                    {isCustomPhoneEdit ? (
                      <button
                        type="button"
                        onClick={() => {
                          setIsCustomPhoneEdit(false);
                          setPhoneMessageText(computedTemplateBody);
                        }}
                        className="text-[#8696a0] hover:text-white underline cursor-pointer flex items-center gap-0.5"
                        title="Reset to template variables"
                      >
                        <RotateCcw className="h-2.5 w-2.5" />
                        <span>Reset</span>
                      </button>
                    ) : (
                      <span className="text-[9px] text-[#8696a0]">Click text to edit</span>
                    )}
                  </div>

                  <textarea
                    value={phoneMessageText}
                    onChange={(e) => {
                      setPhoneMessageText(e.target.value);
                      setIsCustomPhoneEdit(true);
                    }}
                    rows={Math.max(5, phoneMessageText.split("\n").length)}
                    className="w-full bg-transparent text-[#e9edef] text-xs resize-none outline-none leading-relaxed border-0 p-0 focus:ring-0 placeholder-[#8696a0] font-sans selection:bg-emerald-600"
                    placeholder="Type or edit message directly on phone..."
                  />

                  <div className="flex items-center justify-between text-[10px] text-[#8696a0] pt-1 border-t border-[#02735e]/40">
                    <span className="text-[9px] text-emerald-300/80">
                      {isCustomPhoneEdit ? "✎ Custom edited message" : "✓ Synced with template"}
                    </span>
                    <div className="flex items-center gap-1">
                      <span>Just now</span>
                      <CheckCheck className="h-3.5 w-3.5 text-[#53bdeb]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Simulated Input Field */}
              <div className="h-11 bg-[#1f2c34] rounded-b-[26px] px-3 flex items-center justify-between text-[#8696a0] text-xs">
                <span>Reply to business...</span>
                <Send className="h-4 w-4 text-[#8696a0]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Connected Numbers (Contacts Directory) */}
      {activeTab === "senders" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <span>Connected WhatsApp Numbers &amp; Contacts</span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {contacts.length} Connected
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                Contacts synchronized with your Contacts directory that receive WhatsApp broadcasts.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAddContactModalOpen(true)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Contact Number</span>
              </button>
              <button
                onClick={fetchData}
                disabled={loading}
                className="p-2 text-slate-500 hover:text-slate-800 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                title="Refresh Contacts"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin text-emerald-600" : ""}`} />
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search connected contacts by name, phone, email, or company..."
              value={contactSearchText}
              onChange={(e) => setContactSearchText(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-emerald-500 focus:bg-white transition-all"
            />
          </div>

          {contacts.length === 0 ? (
            <div className="p-10 text-center space-y-3 border border-dashed border-slate-200 rounded-xl">
              <div className="h-10 w-10 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">No contact numbers connected yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Add contacts directly using the button above, or add them on the Contacts page with phone numbers.
              </p>
              <button
                onClick={() => setAddContactModalOpen(true)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add First Contact</span>
              </button>
            </div>
          ) : filteredContacts.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No contacts matching &quot;{contactSearchText}&quot;
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 p-2 rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0">
                      {contact.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-slate-900 flex items-center gap-2">
                        <span>{contact.name}</span>
                        {contact.company && (
                          <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            {contact.company}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="font-mono font-medium text-emerald-700">{contact.phone}</span>
                        {contact.email && !contact.email.includes("@whatsapp.contact") && (
                          <>
                            <span>•</span>
                            <span>{contact.email}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:self-center self-end">
                    <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-semibold px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200">
                      <CheckCircle2 className="h-3 w-3" /> WhatsApp Opted In
                    </span>
                    <button
                      onClick={() => handleQuickSendToContact(contact)}
                      className="px-2.5 py-1 text-xs font-medium rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-emerald-700 transition-colors cursor-pointer flex items-center gap-1"
                      title="Send test message in simulator"
                    >
                      <Send className="h-3 w-3 text-emerald-600" />
                      <span>Message</span>
                    </button>
                    <button
                      onClick={() => handleDeleteContact(contact.id, contact.name)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Remove contact"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* New Broadcast Modal */}
      {campaignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Launch WhatsApp Broadcast</h3>
              <button
                onClick={() => setCampaignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VIP Customer Flash Promo"
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Message Template</label>
                <select
                  value={campTemplateId}
                  onChange={(e) => setCampTemplateId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                >
                  <option value="">Select an approved template</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1.5">Recipient Audience</label>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setCampAudienceMode("contacts")}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                      campAudienceMode === "contacts"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold shadow-xs"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>Contacts Directory ({contacts.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCampAudienceMode("manual")}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
                      campAudienceMode === "manual"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold shadow-xs"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span>✍️ Manual Numbers</span>
                  </button>
                </div>

                {campAudienceMode === "contacts" ? (
                  <div className="border border-slate-200 rounded-lg p-2.5 space-y-2 bg-slate-50/50">
                    <div className="flex items-center justify-between text-[11px] pb-1.5 border-b border-slate-200">
                      <label className="flex items-center gap-1.5 text-slate-700 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedContactIds.length === contacts.length && contacts.length > 0}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedContactIds(contacts.map((c) => c.id));
                            } else {
                              setSelectedContactIds([]);
                            }
                          }}
                          className="rounded text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>Select All Contacts ({contacts.length})</span>
                      </label>
                      <span className="text-emerald-700 font-semibold">
                        {selectedContactIds.length} Selected
                      </span>
                    </div>

                    {contacts.length === 0 ? (
                      <div className="p-4 text-center text-slate-400 text-xs">
                        No contacts with phone numbers found yet. Add phone numbers on the Contacts page or switch to manual input.
                      </div>
                    ) : (
                      <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                        {contacts.map((contact) => (
                          <label
                            key={contact.id}
                            className={`flex items-center justify-between p-2 rounded-md border text-xs cursor-pointer transition-colors ${
                              selectedContactIds.includes(contact.id)
                                ? "bg-white border-emerald-300 text-slate-900 shadow-2xs"
                                : "bg-white/60 border-slate-200 text-slate-600 hover:bg-white"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={selectedContactIds.includes(contact.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedContactIds([...selectedContactIds, contact.id]);
                                  } else {
                                    setSelectedContactIds(selectedContactIds.filter((id) => id !== contact.id));
                                  }
                                }}
                                className="rounded text-emerald-600 focus:ring-emerald-500"
                              />
                              <div>
                                <span className="font-medium text-slate-900">{contact.name}</span>
                                {contact.company && (
                                  <span className="text-[10px] text-slate-400 ml-1.5">
                                    • {contact.company}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="font-mono text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              {contact.phone}
                            </span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <textarea
                      rows={3}
                      required
                      placeholder="9876543210&#10;9876543211&#10;9876543212"
                      value={campRecipientsText}
                      onChange={(e) => setCampRecipientsText(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono focus:outline-hidden focus:border-emerald-500"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Variable Values (Pipe &apos;|&apos; separated for placeholders)
                </label>
                <input
                  type="text"
                  placeholder="John|25% OFF|https://xspaceweb.com"
                  value={campVariablesText}
                  onChange={(e) => setCampVariablesText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCampaignModalOpen(false)}
                  className="px-3.5 py-2 text-xs rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? "Dispatching..." : "Launch Broadcast"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contact to WhatsApp Audience Modal */}
      {addContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <Users className="h-4 w-4" />
                </div>
                <h3 className="text-sm font-semibold text-slate-900">Add WhatsApp Contact</h3>
              </div>
              <button
                onClick={() => setAddContactModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-4">
              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  WhatsApp Phone Number <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 font-medium">+91</span>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={newContactPhone}
                    onChange={(e) => setNewContactPhone(e.target.value)}
                    className="w-full pl-12 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 font-mono focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  Recipient phone number that will receive WhatsApp broadcast messages.
                </p>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="alex@example.com"
                  value={newContactEmail}
                  onChange={(e) => setNewContactEmail(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Company / Organization <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acme Innovations"
                  value={newContactCompany}
                  onChange={(e) => setNewContactCompany(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                />
              </div>

              <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-100 text-[11px] text-emerald-800 space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Two-Way Directory Synchronization</span>
                </div>
                <p className="text-slate-600 text-[10px]">
                  This contact will be saved to your Contacts Directory and can be selected for WhatsApp broadcasts or Email campaigns.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddContactModalOpen(false)}
                  className="px-3.5 py-2 text-xs rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingContact}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {addingContact ? "Adding..." : "Add to Audience"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create WhatsApp Template Modal */}
      {createTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl p-6 shadow-2xl space-y-4 text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">Create WhatsApp Template</h3>
                  <p className="text-[11px] text-slate-500">
                    Register a new broadcast template with human-readable dynamic variables.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCreateTemplateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs px-2 py-1 rounded cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateTemplate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Template Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. event_invitation or promo_blast"
                    value={newTmplName}
                    onChange={(e) => setNewTmplName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono focus:outline-hidden focus:border-emerald-500"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Auto-formatted to snake_case</p>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Template Category
                  </label>
                  <select
                    value={newTmplCategory}
                    onChange={(e) => setNewTmplCategory(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  >
                    <option value="MARKETING">MARKETING (Promotions &amp; Events)</option>
                    <option value="UTILITY">UTILITY (Alerts, Reminders &amp; Updates)</option>
                    <option value="AUTHENTICATION">AUTHENTICATION (OTPs &amp; Security)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Fast2SMS Message ID <span className="text-slate-400 font-normal">(Optional numeric ID)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 1005 (from Fast2SMS WhatsApp Manager)"
                  value={newTmplFast2smsId}
                  onChange={(e) => setNewTmplFast2smsId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono focus:outline-hidden focus:border-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Leave blank if you are designing or testing in simulator mode.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-700 font-medium">
                    Template Message Body <span className="text-rose-500">*</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-slate-500 mr-1">Insert variable:</span>
                    {[1, 2, 3, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setNewTmplBody((prev) => prev + ` {{${num}}}`)}
                        className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-[10px] font-mono font-bold cursor-pointer transition-colors"
                      >
                        +{`{{${num}}}`}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={4}
                  required
                  placeholder="Hey {{1}}! You are cordially invited to our live masterclass on {{2}} at {{3}}. Reserve seat: {{4}}"
                  value={newTmplBody}
                  onChange={(e) => setNewTmplBody(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-hidden focus:border-emerald-500 leading-relaxed font-sans"
                />
              </div>

              {/* Dynamic Readable Variables Config */}
              {newTmplVariables.length > 0 && (
                <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 text-[11px]">
                      Named Variables ({newTmplVariables.length} Detected)
                    </span>
                    <span className="text-[10px] text-slate-500">Readable labels &amp; default sample values</span>
                  </div>

                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {newTmplVariables.map((v, i) => (
                      <div
                        key={i}
                        className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-white p-2 rounded-lg border border-slate-200"
                      >
                        <div className="sm:col-span-3 flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">
                            {`{{${i + 1}}}`}
                          </span>
                          <span className="text-[11px] font-medium text-slate-700">Label:</span>
                        </div>
                        <div className="sm:col-span-4">
                          <input
                            type="text"
                            value={v.label}
                            onChange={(e) => {
                              const updated = [...newTmplVariables];
                              updated[i].label = e.target.value;
                              setNewTmplVariables(updated);
                            }}
                            placeholder="e.g. Attendee Name"
                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-900 text-[11px] focus:bg-white focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>
                        <div className="sm:col-span-5">
                          <input
                            type="text"
                            value={v.sample}
                            onChange={(e) => {
                              const updated = [...newTmplVariables];
                              updated[i].sample = e.target.value;
                              setNewTmplVariables(updated);
                            }}
                            placeholder="Sample e.g. Sarah"
                            className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-900 text-[11px] focus:bg-white focus:outline-hidden focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Preview Bubble */}
              {newTmplBody && (
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Live WhatsApp Bubble Preview:
                  </span>
                  <div className="bg-[#0b141a] p-3 rounded-xl border border-slate-700">
                    <div className="bg-[#005c4b] text-[#e9edef] rounded-xl p-2.5 text-xs max-w-[90%] shadow-sm leading-relaxed">
                      <p className="whitespace-pre-wrap">
                        {(() => {
                          let body = newTmplBody;
                          newTmplVariables.forEach((v, idx) => {
                            body = body.split(`{{${idx + 1}}}`).join(v.sample || `[${v.label || `Var ${idx + 1}`}]`);
                          });
                          return body;
                        })()}
                      </p>
                      <div className="text-right text-[9px] text-[#8696a0] pt-1">Just now ✓✓</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateTemplateModalOpen(false)}
                  className="px-3.5 py-2 text-xs rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingTemplate}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {savingTemplate ? "Saving..." : "Save & Register Template"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
