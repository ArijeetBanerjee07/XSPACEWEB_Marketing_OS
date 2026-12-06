"use client";

import { useEffect, useState, useMemo } from "react";
import {
  MessageSquare,
  Send,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Smartphone,
  Sparkles,
  CheckCheck,
  ShieldCheck,
  Layers,
  TrendingUp,
  Users,
  Search,
  Trash2,
  FileText,
  KeyRound,
  Link2,
  UploadCloud,
  Info,
  Star,
} from "lucide-react";
import {
  validateMetaWhatsAppTemplate,
  formatWhatsAppTemplateName,
} from "@/lib/whatsapp/template-validator";

interface WhatsAppAccount {
  id: string;
  phoneNumber: string;
  senderName: string | null;
  businessName?: string | null;
  provider: string;
  wabaId?: string | null;
  phoneNumberId?: string | null;
  qualityRating?: string | null;
  connectionMethod?: string;
  isDefault?: boolean;
  hasAccessToken?: boolean;
  maskedToken?: string | null;
  status: string;
}

interface WhatsAppTemplate {
  id: string;
  name: string;
  providerTemplateId?: string | null;
  category: string;
  language: string;
  headerType?: string | null;
  headerText?: string | null;
  headerMediaUrl?: string | null;
  body: string;
  footerText?: string | null;
  sampleValues: string[];
  status: string;
  rejectionReason?: string | null;
}

interface WhatsAppCampaign {
  id: string;
  name: string;
  mode?: string;
  status: string;
  totalRecipients: number;
  sentCount: number;
  deliveredCount: number;
  readCount?: number;
  failedCount: number;
  createdAt: string;
  sentAt: string | null;
  account?: WhatsAppAccount | null;
  template?: WhatsAppTemplate | null;
}

interface OverviewData {
  connection: {
    isConnected: boolean;
    activeAccount: WhatsAppAccount | null;
    accountCount: number;
  };
  stats: {
    accounts: number;
    templates: number;
    approvedTemplates: number;
    campaigns: number;
    messagesSent: number;
    deliveredMessages: number;
    readMessages: number;
    failedMessages: number;
    deliveryRate: number;
  };
}

interface ContactItem {
  id: string;
  name: string;
  phone: string;
  whatsappConsent?: string;
  email: string;
  company: string | null;
}

interface MetaConfig {
  metaAppConfigured: boolean;
  metaAppId: string | null;
  embeddedConfigId: string | null;
}

declare global {
  interface Window {
    FB?: any;
    fbAsyncInit?: () => void;
  }
}

export default function WhatsAppMarketingPage() {
  const [activeTab, setActiveTab] = useState<
    "campaigns" | "templates" | "quick-send" | "senders"
  >("campaigns");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [campaigns, setCampaigns] = useState<WhatsAppCampaign[]>([]);
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>([]);
  const [accounts, setAccounts] = useState<WhatsAppAccount[]>([]);
  const [metaConfig, setMetaConfig] = useState<MetaConfig>({
    metaAppConfigured: false,
    metaAppId: null,
    embeddedConfigId: null,
  });
  const [contacts, setContacts] = useState<ContactItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [syncingMeta, setSyncingMeta] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Connect Meta Cloud API Modal
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [connPhoneNumberId, setConnPhoneNumberId] = useState("");
  const [connWabaId, setConnWabaId] = useState("");
  const [connAccessToken, setConnAccessToken] = useState("");
  const [connSenderName, setConnSenderName] = useState("");
  const [connectingAccount, setConnectingAccount] = useState(false);
  const [embeddedSignupLoading, setEmbeddedSignupLoading] = useState(false);

  // Quick Send State
  const [quickAccountId, setQuickAccountId] = useState("");
  const [quickMode, setQuickMode] = useState<"TEMPLATE" | "TEXT">("TEMPLATE");
  const [quickPhone, setQuickPhone] = useState("");
  const [quickSelectedTemplateId, setQuickSelectedTemplateId] = useState("");
  const [quickVariables, setQuickVariables] = useState<string[]>([]);
  const [quickTextMessage, setQuickTextMessage] = useState(
    "Hello! This is a message from our WhatsApp Cloud API integration."
  );
  const [sendingQuick, setSendingQuick] = useState(false);

  // Create Template Modal State
  const [createTemplateModalOpen, setCreateTemplateModalOpen] = useState(false);
  const [newTmplName, setNewTmplName] = useState("");
  const [newTmplCategory, setNewTmplCategory] = useState<
    "MARKETING" | "UTILITY" | "AUTHENTICATION"
  >("MARKETING");
  const [newTmplLanguage, setNewTmplLanguage] = useState("en_US");
  const [newTmplHeaderType, setNewTmplHeaderType] = useState<
    "NONE" | "TEXT" | "IMAGE" | "VIDEO" | "DOCUMENT"
  >("NONE");
  const [newTmplHeaderText, setNewTmplHeaderText] = useState("");
  const [newTmplHeaderMediaUrl, setNewTmplHeaderMediaUrl] = useState("");
  const [newTmplBody, setNewTmplBody] = useState("");
  const [newTmplFooterText, setNewTmplFooterText] = useState("");
  const [newTmplVariables, setNewTmplVariables] = useState<
    { label: string; sample: string }[]
  >([]);
  const [savingTemplate, setSavingTemplate] = useState(false);

  // New Campaign Modal State
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [campName, setCampName] = useState("");
  const [campAccountId, setCampAccountId] = useState("");
  const [campTemplateId, setCampTemplateId] = useState("");
  const [campAudienceMode, setCampAudienceMode] = useState<"contacts" | "manual">(
    "contacts"
  );
  const [selectedContactIds, setSelectedContactIds] = useState<string[]>([]);
  const [campRecipientsText, setCampRecipientsText] = useState("");
  const [campVariablesText, setCampVariablesText] = useState("");

  // Add Contact Modal State
  const [addContactModalOpen, setAddContactModalOpen] = useState(false);
  const [newContactName, setNewContactName] = useState("");
  const [newContactPhone, setNewContactPhone] = useState("");
  const [newContactEmail, setNewContactEmail] = useState("");
  const [newContactCompany, setNewContactCompany] = useState("");
  const [addingContact, setAddingContact] = useState(false);
  const [contactSearchText, setContactSearchText] = useState("");

  const showNotice = (type: "success" | "error", message: string) => {
    setNotice({ type, message });
    setTimeout(() => setNotice(null), 6500);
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
        setSelectedContactIds(
          contJson.data
            .filter((c: ContactItem) => c.whatsappConsent !== "OPTED_OUT")
            .map((c: ContactItem) => c.id)
        );
      }

      if (ovRes.ok) setOverview(ovJson);
      if (campRes.ok) setCampaigns(campJson.data || []);

      const loadedAccounts: WhatsAppAccount[] = accJson.data || [];
      setAccounts(loadedAccounts);
      if (accJson.metaConfig) setMetaConfig(accJson.metaConfig);

      if (loadedAccounts.length > 0) {
        const def = loadedAccounts.find((a) => a.isDefault) || loadedAccounts[0];
        if (!quickAccountId) setQuickAccountId(def.id);
        if (!campAccountId) setCampAccountId(def.id);
      }

      const loadedTemplates: WhatsAppTemplate[] = tmplJson.data || [];
      setTemplates(loadedTemplates);

      if (loadedTemplates.length > 0 && !quickSelectedTemplateId) {
        const approved =
          loadedTemplates.find((t) => t.status === "APPROVED") || loadedTemplates[0];
        setQuickSelectedTemplateId(approved.id);
        setQuickVariables(approved.sampleValues || []);
      }
    } catch {
      showNotice("error", "Failed to load WhatsApp data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      const connected = params.get("connected");
      const count = params.get("count");
      const error = params.get("error");

      if (tab === "senders" || tab === "templates" || tab === "quick-send") {
        setActiveTab(tab);
      }
      if (connected) {
        showNotice(
          "success",
          `Connected ${count || "1"} Meta WhatsApp Business phone number(s) for this workspace!`
        );
        window.history.replaceState({}, "", "/dashboard/whatsapp");
      } else if (error) {
        showNotice("error", error);
        window.history.replaceState({}, "", "/dashboard/whatsapp");
      }
    }
  }, []);

  // Load Facebook JS SDK if Embedded Config ID is present
  useEffect(() => {
    if (!metaConfig.metaAppId || typeof window === "undefined") return;
    if (document.getElementById("facebook-jssdk")) return;

    window.fbAsyncInit = function () {
      window.FB?.init({
        appId: metaConfig.metaAppId,
        autoLogAppEvents: true,
        xfbml: true,
        version: "v21.0",
      });
    };

    const script = document.createElement("script");
    script.id = "facebook-jssdk";
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, [metaConfig.metaAppId]);

  // Embedded Signup / OAuth Launcher
  const handleLaunchMetaEmbeddedSignup = () => {
    const isHttps =
      typeof window !== "undefined" && window.location.protocol === "https:";

    // If Embedded Config ID + HTTPS + FB SDK loaded -> use Meta's official Embedded Signup popup
    if (metaConfig.embeddedConfigId && isHttps && window.FB) {
      setEmbeddedSignupLoading(true);
      let sessionWabaId: string | undefined;
      let sessionPhoneNumberId: string | undefined;

      const messageListener = (event: MessageEvent) => {
        if (
          event.origin !== "https://www.facebook.com" &&
          event.origin !== "https://web.facebook.com"
        ) {
          return;
        }
        try {
          const data =
            typeof event.data === "string" ? JSON.parse(event.data) : event.data;
          if (data?.type === "WA_EMBEDDED_SIGNUP" && data?.event === "FINISH") {
            sessionWabaId = data.data?.waba_id;
            sessionPhoneNumberId = data.data?.phone_number_id;
          }
        } catch {
          // ignore non-JSON postMessage
        }
      };

      window.addEventListener("message", messageListener);

      window.FB.login(
        async (response: any) => {
          window.removeEventListener("message", messageListener);
          const code = response?.authResponse?.code;
          if (!code) {
            setEmbeddedSignupLoading(false);
            showNotice("error", "Meta Embedded Signup was cancelled or did not grant access.");
            return;
          }

          try {
            const res = await fetch("/api/dashboard/whatsapp/embedded-signup", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                code,
                wabaId: sessionWabaId,
                phoneNumberId: sessionPhoneNumberId,
              }),
            });
            const json = await res.json();
            if (!res.ok || !json.success) {
              throw new Error(json.error || "Embedded signup failed");
            }
            showNotice(
              "success",
              `Connected ${json.count} WhatsApp Business account(s) via Meta Embedded Signup!`
            );
            await fetchData();
          } catch (err: any) {
            showNotice("error", err.message || "Failed to finish WhatsApp signup");
          } finally {
            setEmbeddedSignupLoading(false);
          }
        },
        {
          config_id: metaConfig.embeddedConfigId,
          response_type: "code",
          override_default_response_type: true,
          extras: {
            setup: {},
            featureType: "",
            sessionInfoVersion: "3",
          },
        }
      );
      return;
    }

    // Fallback to Server-Side Meta OAuth Redirect (works natively on http://localhost:3000 too!)
    window.location.href = "/api/dashboard/whatsapp/oauth";
  };

  const handleConnectManualCloudApi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connPhoneNumberId.trim() || !connAccessToken.trim()) {
      showNotice("error", "Phone Number ID and Access Token are required.");
      return;
    }

    try {
      setConnectingAccount(true);
      const res = await fetch("/api/dashboard/whatsapp/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phoneNumberId: connPhoneNumberId.trim(),
          wabaId: connWabaId.trim() || undefined,
          accessToken: connAccessToken.trim(),
          senderName: connSenderName.trim() || undefined,
          isDefault: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Meta rejected credentials.");
      }

      showNotice(
        "success",
        `Verified & connected ${json.data.phoneNumber} (${json.data.senderName}) live with Meta Cloud API!`
      );
      setConnectModalOpen(false);
      setConnPhoneNumberId("");
      setConnWabaId("");
      setConnAccessToken("");
      setConnSenderName("");
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message || "Failed to verify WhatsApp Cloud API credentials");
    } finally {
      setConnectingAccount(false);
    }
  };

  const handleAccountAction = async (
    action: "verify_account" | "set_default",
    id: string
  ) => {
    try {
      setActionLoading(true);
      const res = await fetch("/api/dashboard/whatsapp/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, id }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Account action failed");
      }
      showNotice(
        "success",
        action === "verify_account"
          ? "Live Meta connection verified!"
          : "Default WhatsApp sender updated."
      );
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDisconnectAccount = async (id: string, phone: string) => {
    if (!confirm(`Disconnect WhatsApp number ${phone} from this workspace?`)) return;
    try {
      const res = await fetch(`/api/dashboard/whatsapp/accounts?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to disconnect account");
      showNotice("success", `Disconnected ${phone}.`);
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    }
  };

  const handleSyncTemplatesFromMeta = async () => {
    try {
      setSyncingMeta(true);
      const res = await fetch("/api/dashboard/whatsapp/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_meta" }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to sync templates from Meta");
      }
      showNotice(
        "success",
        `Synced ${json.syncedCount} template(s) directly from your Meta WABA!`
      );
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    } finally {
      setSyncingMeta(false);
    }
  };

  const handleSeedStarters = async () => {
    try {
      setActionLoading(true);
      const res = await fetch("/api/dashboard/whatsapp/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_defaults" }),
      });
      if (!res.ok) throw new Error("Failed to load starter templates");
      showNotice(
        "success",
        "Loaded Meta-compliant starter templates! Sync with Meta or submit drafts to Meta for approval."
      );
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitExistingTemplateToMeta = async (id: string, name: string) => {
    try {
      setActionLoading(true);
      const res = await fetch("/api/dashboard/whatsapp/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_to_meta", id }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to submit template to Meta");
      }
      showNotice(
        "success",
        `Template "${name}" submitted to Meta for approval (Status: ${json.data.status}).`
      );
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Real-time Meta Template Validation
  const templateValidation = useMemo(() => {
    return validateMetaWhatsAppTemplate({
      name: newTmplName,
      category: newTmplCategory,
      language: newTmplLanguage,
      headerType: newTmplHeaderType,
      headerText: newTmplHeaderText,
      headerMediaUrl: newTmplHeaderMediaUrl,
      body: newTmplBody,
      footerText: newTmplFooterText,
      sampleValues: newTmplVariables.map((v) => v.sample),
    });
  }, [
    newTmplName,
    newTmplCategory,
    newTmplLanguage,
    newTmplHeaderType,
    newTmplHeaderText,
    newTmplHeaderMediaUrl,
    newTmplBody,
    newTmplFooterText,
    newTmplVariables,
  ]);

  // Automatically detect variables when editing template body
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
                ? "Customer Name"
                : num === 2
                ? "Order / Offer Detail"
                : `Variable {{${num}}}`,
            sample:
              num === 1
                ? "Priya"
                : num === 2
                ? "#ORD-4821"
                : num === 3
                ? "https://xspaceweb.com"
                : "Value",
          }
        );
      });
    });
  }, [newTmplBody]);

  const handleSaveTemplate = async (submitToMeta: boolean) => {
    if (!templateValidation.valid) {
      showNotice("error", templateValidation.errors[0]);
      return;
    }

    try {
      setSavingTemplate(true);
      const res = await fetch("/api/dashboard/whatsapp/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: templateValidation.formattedName,
          category: newTmplCategory,
          language: newTmplLanguage,
          headerType: newTmplHeaderType,
          headerText: newTmplHeaderText.trim() || null,
          headerMediaUrl: newTmplHeaderMediaUrl.trim() || null,
          body: newTmplBody.trim(),
          footerText: newTmplFooterText.trim() || null,
          sampleValues: newTmplVariables.map((v) => v.sample.trim()),
          submitToMeta,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save template");
      }

      showNotice(
        "success",
        submitToMeta
          ? `Template "${json.data.name}" submitted to Meta for approval (${json.data.status})!`
          : `Template "${json.data.name}" saved as Draft.`
      );
      setCreateTemplateModalOpen(false);
      setNewTmplName("");
      setNewTmplBody("");
      setNewTmplHeaderText("");
      setNewTmplHeaderMediaUrl("");
      setNewTmplFooterText("");
      setNewTmplVariables([]);
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleDeleteTemplate = async (id: string, name: string) => {
    if (!confirm(`Delete template "${name}"?`)) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/dashboard/whatsapp/templates?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete template");
      showNotice("success", `Template "${name}" deleted.`);
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleQuickSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPhone.trim()) {
      showNotice("error", "Please enter a recipient mobile number.");
      return;
    }

    try {
      setSendingQuick(true);
      const res = await fetch("/api/dashboard/whatsapp/send-quick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: quickAccountId || undefined,
          mode: quickMode,
          phone: quickPhone.trim(),
          templateId: quickMode === "TEMPLATE" ? quickSelectedTemplateId : undefined,
          variables: quickMode === "TEMPLATE" ? quickVariables : [],
          message: quickMode === "TEXT" ? quickTextMessage : undefined,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        showNotice("success", json.notice || `Live WhatsApp message sent to ${quickPhone}!`);
        await fetchData();
      } else {
        showNotice("error", json.error || "Meta Cloud API rejected message.");
      }
    } catch {
      showNotice("error", "Network error during live WhatsApp dispatch.");
    } finally {
      setSendingQuick(false);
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
        showNotice("error", "Select at least one contact with a valid phone number.");
        return;
      }
    } else {
      recipientList = campRecipientsText
        .split(/[\n,]+/)
        .map((n) => n.trim())
        .filter((n) => n.replace(/\D/g, "").length >= 10);

      if (recipientList.length === 0) {
        showNotice("error", "Enter at least one valid recipient phone number.");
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
          accountId: campAccountId || undefined,
          templateId: campTemplateId || undefined,
          recipients: recipientList,
          variables: varList,
          sendNow: true,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        showNotice(
          "success",
          `Broadcast "${campName}" dispatched via Meta Cloud API (${json.data.sentCount} sent, ${json.data.failedCount} failed)!`
        );
        setCampaignModalOpen(false);
        setCampName("");
        setCampRecipientsText("");
        setCampVariablesText("");
        await fetchData();
      } else {
        showNotice("error", json.error || "Failed to launch campaign.");
      }
    } catch {
      showNotice("error", "Error creating WhatsApp campaign.");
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
        `Contact "${data.data.name}" added and marked WhatsApp Opted-In!`
      );
      setAddContactModalOpen(false);
      setNewContactName("");
      setNewContactPhone("");
      setNewContactEmail("");
      setNewContactCompany("");
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message || "Failed to add contact");
    } finally {
      setAddingContact(false);
    }
  };

  const handleDeleteContact = async (id: string, name: string) => {
    if (!confirm(`Remove "${name}" from your WhatsApp audience?`)) return;
    try {
      setActionLoading(true);
      const res = await fetch(`/api/dashboard/whatsapp/contacts?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to remove contact");
      showNotice("success", `Contact "${name}" removed.`);
      await fetchData();
    } catch (err: any) {
      showNotice("error", err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const activeAccount = useMemo(() => {
    return (
      accounts.find((a) => a.id === quickAccountId) ||
      accounts.find((a) => a.isDefault) ||
      accounts[0] ||
      null
    );
  }, [accounts, quickAccountId]);

  const approvedTemplates = useMemo(
    () => templates.filter((t) => t.status === "APPROVED"),
    [templates]
  );

  const activeTemplate = useMemo(() => {
    return templates.find((t) => t.id === quickSelectedTemplateId) || templates[0];
  }, [templates, quickSelectedTemplateId]);

  const renderedPreviewBody = useMemo(() => {
    if (quickMode === "TEXT") {
      return quickTextMessage || "Type your message...";
    }
    if (!activeTemplate) return "Select an approved template to preview.";
    let body = activeTemplate.body;
    quickVariables.forEach((val, idx) => {
      body = body.split(`{{${idx + 1}}}`).join(val || `[Var ${idx + 1}]`);
    });
    return body;
  }, [quickMode, quickTextMessage, activeTemplate, quickVariables]);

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
              WhatsApp Cloud API
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                activeAccount
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              {activeAccount ? `Live: ${activeAccount.phoneNumber}` : "Account Not Connected"}
            </span>
          </div>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Multi-tenant Meta WhatsApp Business Platform: connect your own WABA number, sync Meta templates, and send live.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!activeAccount && (
            <button
              onClick={() => setActiveTab("senders")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Connect WhatsApp Account</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab("quick-send")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 shadow-xs transition-colors cursor-pointer"
          >
            <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
            <span>Quick Live Send</span>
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

      {/* Workspace Onboarding Callout if no WhatsApp Account Connected */}
      {!loading && accounts.length === 0 && (
        <div className="p-5 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Connect Your Workspace&apos;s Meta WhatsApp Business Account</span>
            </h2>
            <p className="text-xs text-slate-600 max-w-2xl">
              Each customer connects their own Meta WhatsApp number via Embedded Signup or their Cloud API Phone Number ID &amp; Access Token. Nothing is sent through shared numbers.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleLaunchMetaEmbeddedSignup}
              disabled={embeddedSignupLoading}
              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50"
            >
              {embeddedSignupLoading ? "Connecting..." : "Connect via Meta Login"}
            </button>
            <button
              onClick={() => setConnectModalOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50 text-xs font-semibold cursor-pointer"
            >
              Enter Cloud API Keys
            </button>
          </div>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Connected Senders</span>
            <Smartphone className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900 font-mono">
            {accounts.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500 truncate">
            {activeAccount ? activeAccount.phoneNumber : "Connect Meta WABA"}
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
            {contacts.length} Contacts with Phone
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Messages Sent</span>
            <CheckCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {overview?.stats.messagesSent ?? 0}
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
            <TrendingUp className="h-3 w-3" />
            <span>
              {overview?.stats.deliveredMessages ?? 0} delivered •{" "}
              {overview?.stats.readMessages ?? 0} read
            </span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Approved Templates</span>
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            {approvedTemplates.length} / {templates.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">Meta Cloud API Ready</div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200 flex flex-wrap items-center gap-5 text-xs font-semibold">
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
          Meta Templates ({templates.length})
        </button>
        <button
          onClick={() => setActiveTab("quick-send")}
          className={`pb-3 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "quick-send"
              ? "border-emerald-600 text-emerald-700"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <span>Live Quick Send</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-100 text-emerald-800">
            Cloud API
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
          Connected Senders &amp; Audience ({accounts.length})
        </button>
      </div>

      {/* Tab 1: Campaigns */}
      {activeTab === "campaigns" && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Live Broadcasts &amp; Dispatch Logs
            </h2>
            <button
              onClick={fetchData}
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin text-emerald-600" : ""}`}
              />
            </button>
          </div>

          {campaigns.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">No WhatsApp broadcasts yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Connect your Meta WhatsApp Business number, pick an approved template, and dispatch live messages to your opted-in contacts.
              </p>
              <div className="pt-2 flex items-center justify-center gap-2">
                <button
                  onClick={() => setActiveTab("senders")}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 cursor-pointer"
                >
                  Manage Senders &amp; Contacts
                </button>
                <button
                  onClick={() => setCampaignModalOpen(true)}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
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
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                          camp.status === "SENT"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : camp.status === "FAILED"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : camp.status === "PARTIAL"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {camp.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>Template: {camp.template?.name || "24h Free-Form Text"}</span>
                      <span>•</span>
                      <span>Sender: {camp.account?.phoneNumber || "Workspace Default"}</span>
                      <span>•</span>
                      <span>Recipients: {camp.totalRecipients}</span>
                      {camp.sentAt && (
                        <>
                          <span>•</span>
                          <span>Sent: {new Date(camp.sentAt).toLocaleString()}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right text-xs">
                    <div>
                      <div className="font-semibold text-emerald-600 flex items-center gap-1 justify-end">
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>
                          {camp.sentCount} sent • {camp.deliveredCount} delivered
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {camp.failedCount > 0 ? `${camp.failedCount} failed` : "0 errors"}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Meta Templates */}
      {activeTab === "templates" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Meta WhatsApp Message Templates
              </h2>
              <p className="text-xs text-slate-500">
                Validated against Meta&apos;s naming, variable, header/footer, and category compliance rules.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSyncTemplatesFromMeta}
                disabled={syncingMeta}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${syncingMeta ? "animate-spin" : ""}`} />
                <span>{syncingMeta ? "Syncing Meta..." : "Sync from Meta WABA"}</span>
              </button>
              <button
                onClick={handleSeedStarters}
                disabled={actionLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                <span>Load Starters</span>
              </button>
              <button
                onClick={() => setCreateTemplateModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Create Template</span>
              </button>
            </div>
          </div>

          {templates.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-xl border border-slate-200 space-y-3">
              <p className="text-xs text-slate-500">
                No templates yet. Click <strong>Sync from Meta WABA</strong> to pull your approved Meta templates (like <code className="font-mono">hello_world</code>), or create a new template.
              </p>
            </div>
          ) : (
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
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            {tmpl.category}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-600 border border-slate-200">
                            {tmpl.language || "en_US"}
                          </span>
                          {tmpl.providerTemplateId && (
                            <span className="text-[10px] font-mono text-slate-400">
                              Meta ID: {tmpl.providerTemplateId}
                            </span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold border shrink-0 ${
                          tmpl.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : tmpl.status === "PENDING"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : tmpl.status === "REJECTED"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {tmpl.status}
                      </span>
                    </div>

                    {tmpl.headerText && (
                      <div className="text-xs font-semibold text-slate-800 bg-slate-50 px-3 py-1.5 rounded border border-slate-100">
                        Header: {tmpl.headerText}
                      </div>
                    )}

                    <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-700 leading-relaxed font-sans whitespace-pre-wrap">
                      {tmpl.body}
                    </div>

                    {tmpl.footerText && (
                      <div className="text-[11px] text-slate-500">Footer: {tmpl.footerText}</div>
                    )}

                    {tmpl.rejectionReason &&
                      tmpl.rejectionReason !== "NONE" &&
                      tmpl.status === "REJECTED" && (
                        <div className="p-2.5 rounded bg-rose-50 border border-rose-200 text-[11px] text-rose-700">
                          Meta Rejection Reason: {tmpl.rejectionReason}
                        </div>
                      )}

                    {tmpl.sampleValues.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                        {tmpl.sampleValues.map((val, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 text-slate-700 text-[11px] border border-slate-200/60"
                          >
                            <strong className="text-emerald-700 font-mono font-bold">
                              {`{{${idx + 1}}}`}
                            </strong>
                            <span className="font-semibold text-slate-800">&quot;{val}&quot;</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {tmpl.status === "APPROVED" ? (
                        <button
                          onClick={() => {
                            setQuickSelectedTemplateId(tmpl.id);
                            setQuickVariables(tmpl.sampleValues || []);
                            setQuickMode("TEMPLATE");
                            setActiveTab("quick-send");
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                        >
                          <Smartphone className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Send Live &rarr;</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSubmitExistingTemplateToMeta(tmpl.id, tmpl.name)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                        >
                          <UploadCloud className="h-3.5 w-3.5" />
                          <span>Submit to Meta for Review</span>
                        </button>
                      )}
                    </div>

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
          )}
        </div>
      )}

      {/* Tab 3: Live Quick Send */}
      {activeTab === "quick-send" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Live Meta Cloud API Dispatcher
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dispatches real WhatsApp messages directly through your connected workspace number.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateTemplateModalOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Template</span>
              </button>
            </div>

            {activeAccount ? (
              <div className="p-3.5 rounded-xl bg-emerald-50/90 border border-emerald-200 text-emerald-900 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    Sender: {activeAccount.senderName || "WhatsApp Business"} ({activeAccount.phoneNumber})
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200/70 text-emerald-900">
                    META CLOUD LIVE
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800">
                  Note: If using Meta&apos;s sandbox test number (+1 555-143-6050), add the recipient&apos;s mobile number under <strong>Meta App &rarr; WhatsApp &rarr; API Setup &rarr; Recipient phone numbers</strong>.
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between gap-3">
                <span>Connect your workspace&apos;s Meta WhatsApp Business account before sending.</span>
                <button
                  type="button"
                  onClick={() => setActiveTab("senders")}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold shrink-0 cursor-pointer"
                >
                  Connect Account
                </button>
              </div>
            )}

            <form onSubmit={handleQuickSend} className="space-y-4 text-xs">
              {accounts.length > 1 && (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Sending WhatsApp Account
                  </label>
                  <select
                    value={quickAccountId}
                    onChange={(e) => setQuickAccountId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.senderName} ({acc.phoneNumber})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Message Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setQuickMode("TEMPLATE")}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                      quickMode === "TEMPLATE"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    Approved Meta Template
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickMode("TEXT")}
                    className={`py-2 px-3 rounded-lg border text-xs font-semibold cursor-pointer ${
                      quickMode === "TEXT"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    Free-Form Text (24h Window)
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-medium text-slate-700">
                    Recipient Phone Number (with country code, e.g. +919876543210)
                  </label>
                  {contacts.length > 0 && (
                    <select
                      className="text-[11px] text-emerald-700 font-medium bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 cursor-pointer"
                      onChange={(e) => {
                        const contact = contacts.find((c) => c.id === e.target.value);
                        if (contact) {
                          setQuickPhone(contact.phone);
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
                        Autofill Contact ({contacts.length})
                      </option>
                      {contacts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phone})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
                <input
                  type="tel"
                  required
                  placeholder="+919876543210"
                  value={quickPhone}
                  onChange={(e) => setQuickPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-hidden focus:border-emerald-500 font-mono"
                />
              </div>

              {quickMode === "TEMPLATE" ? (
                <>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Select Approved Template
                    </label>
                    <select
                      value={quickSelectedTemplateId}
                      onChange={(e) => {
                        setQuickSelectedTemplateId(e.target.value);
                        const selected = templates.find((t) => t.id === e.target.value);
                        if (selected) setQuickVariables(selected.sampleValues || []);
                      }}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                    >
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.status} • {t.language || "en_US"})
                        </option>
                      ))}
                    </select>
                  </div>

                  {quickVariables.length > 0 && (
                    <div className="space-y-2 p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="font-semibold text-slate-800 text-[11px] block">
                        Template Variables
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {quickVariables.map((val, idx) => (
                          <div key={idx} className="bg-white p-2 rounded-lg border border-slate-200 space-y-1">
                            <span className="text-[10px] font-bold font-mono text-emerald-700">
                              {`{{${idx + 1}}}`}
                            </span>
                            <input
                              type="text"
                              value={val}
                              onChange={(e) => {
                                const updated = [...quickVariables];
                                updated[idx] = e.target.value;
                                setQuickVariables(updated);
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-900 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Direct Reply Message (Only valid if user messaged you in last 24h)
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={quickTextMessage}
                    onChange={(e) => setQuickTextMessage(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg p-3 text-slate-900 focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={sendingQuick || !activeAccount}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sendingQuick ? "Dispatching via Meta..." : "Send Live WhatsApp"}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Live Phone Preview */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-[330px] rounded-[36px] border-4 border-slate-800 bg-[#0c1317] p-2.5 shadow-2xl overflow-hidden">
              <div className="h-14 bg-[#1f2c34] rounded-t-[26px] px-3 flex items-center justify-between text-white border-b border-[#2a3942]">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-xs text-white">
                    {(activeAccount?.senderName || "W").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs font-semibold flex items-center gap-1 text-slate-100">
                      {activeAccount?.senderName || "WhatsApp Business"}
                      <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
                    </div>
                    <div className="text-[10px] text-emerald-400">
                      {activeAccount?.phoneNumber || "Meta Cloud API"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="min-h-[340px] bg-[#0b141a] p-3 flex flex-col justify-end space-y-2">
                <div className="text-center text-[10px] text-[#8696a0] bg-[#182229] py-0.5 px-2 rounded mx-auto">
                  Messages are end-to-end encrypted
                </div>

                <div className="bg-[#005c4b] text-[#e9edef] rounded-2xl rounded-tl-xs p-3 text-xs shadow-md space-y-1.5 max-w-[95%] border border-[#02735e]/60">
                  {quickMode === "TEMPLATE" && activeTemplate?.headerText && (
                    <div className="font-bold text-white text-xs">
                      {activeTemplate.headerText}
                    </div>
                  )}
                  <div className="whitespace-pre-wrap leading-relaxed">
                    {renderedPreviewBody}
                  </div>
                  {quickMode === "TEMPLATE" && activeTemplate?.footerText && (
                    <div className="text-[10px] text-[#a3b8c2] pt-1">
                      {activeTemplate.footerText}
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-1 text-[10px] text-[#8696a0] pt-1">
                    <span>Just now</span>
                    <CheckCheck className="h-3.5 w-3.5 text-[#53bdeb]" />
                  </div>
                </div>
              </div>

              <div className="h-11 bg-[#1f2c34] rounded-b-[26px] px-3 flex items-center justify-between text-[#8696a0] text-xs">
                <span>Reply to business...</span>
                <Send className="h-4 w-4 text-[#8696a0]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Connected Senders & Opted-In Contacts */}
      {activeTab === "senders" && (
        <div className="space-y-6">
          {/* Meta Cloud Account Connections Card */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Workspace WhatsApp Business Accounts ({accounts.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Connect your own Meta WhatsApp number via Embedded Login / OAuth or Meta Cloud API credentials.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleLaunchMetaEmbeddedSignup}
                  disabled={embeddedSignupLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>
                    {embeddedSignupLoading
                      ? "Connecting..."
                      : metaConfig.embeddedConfigId
                      ? "Meta Embedded Signup"
                      : "Connect via Facebook OAuth"}
                  </span>
                </button>
                <button
                  onClick={() => setConnectModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  <span>Connect Cloud API Keys</span>
                </button>
              </div>
            </div>

            {accounts.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl space-y-2">
                <p className="text-xs font-semibold text-slate-800">
                  No WhatsApp Cloud API senders connected for this workspace yet.
                </p>
                <p className="text-[11px] text-slate-500 max-w-lg mx-auto">
                  Click <strong>Connect Cloud API Keys</strong> to verify &amp; attach your Phone Number ID, WABA ID, and Access Token from Meta Developer Portal, or use <strong>Connect via Facebook OAuth</strong>.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {acc.senderName || "WhatsApp Business"}
                        </span>
                        <span className="font-mono text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {acc.phoneNumber}
                        </span>
                        {acc.isDefault && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                            <Star className="h-2.5 w-2.5 fill-blue-600" /> Default
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                            acc.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {acc.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-3 font-mono">
                        <span>Phone ID: {acc.phoneNumberId || "N/A"}</span>
                        {acc.wabaId && <span>WABA ID: {acc.wabaId}</span>}
                        {acc.qualityRating && <span>Quality: {acc.qualityRating}</span>}
                        {acc.maskedToken && <span>Token: {acc.maskedToken}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {!acc.isDefault && (
                        <button
                          onClick={() => handleAccountAction("set_default", acc.id)}
                          disabled={actionLoading}
                          className="px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer"
                        >
                          Set Default
                        </button>
                      )}
                      <button
                        onClick={() => handleAccountAction("verify_account", acc.id)}
                        disabled={actionLoading}
                        className="px-2.5 py-1 text-xs font-medium rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        Verify Live
                      </button>
                      <button
                        onClick={() => handleDisconnectAccount(acc.id, acc.phoneNumber)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 cursor-pointer"
                        title="Disconnect"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Transparent Setup & Enablement Guide */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-sm">
                <Info className="h-4 w-4 text-blue-600 shrink-0" />
                <span>How to Enable &amp; Connect Your WhatsApp Business Number</span>
              </div>
              <span className="text-[10px] font-mono bg-white border border-blue-200 text-blue-700 px-2 py-0.5 rounded">
                Multi-Tenant Cloud API
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
              <div className="bg-white rounded-lg p-3 border border-blue-100 space-y-1">
                <div className="font-semibold text-slate-900">1. Meta Security Check</div>
                <p className="text-slate-600">
                  Enable <strong>Two-Factor Authentication (2FA)</strong> on your Facebook account and verify your email in Meta Business Portfolio before onboarding WhatsApp.
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-blue-100 space-y-1">
                <div className="font-semibold text-slate-900">2. Dedicated Phone Number</div>
                <p className="text-slate-600">
                  Use a fresh phone number (not active on the mobile WhatsApp app) or use Meta&apos;s sandbox test number. For production, create a permanent <strong>System User Token</strong>.
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-blue-100 space-y-1">
                <div className="font-semibold text-slate-900">3. Sandbox vs. Production</div>
                <p className="text-slate-600">
                  Meta&apos;s free test number (<code className="font-mono">+1 555...</code>) only sends to 5 allowlisted numbers. Adding a real business number removes this limit.
                </p>
              </div>
              <div className="bg-white rounded-lg p-3 border border-blue-100 space-y-1">
                <div className="font-semibold text-slate-900">4. Sync Templates &amp; Send</div>
                <p className="text-slate-600">
                  After connecting, open <strong>Meta Templates</strong> and click <strong>Sync from Meta WABA</strong> to pull approved templates before launching broadcasts.
                </p>
              </div>
            </div>
          </div>

          {/* Contacts Audience Card */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-xs p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <span>WhatsApp Contacts Directory ({contacts.length})</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Contacts with phone numbers. Opted-out contacts are automatically excluded from sends.
                </p>
              </div>
              <button
                onClick={() => setAddContactModalOpen(true)}
                className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Contact</span>
              </button>
            </div>

            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search contacts by name, phone, email..."
                value={contactSearchText}
                onChange={(e) => setContactSearchText(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg"
              />
            </div>

            {filteredContacts.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No contacts with phone numbers found.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredContacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/60 p-2 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center shrink-0">
                        {contact.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-slate-900">
                          {contact.name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {contact.phone}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          contact.whatsappConsent === "OPTED_OUT"
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : contact.whatsappConsent === "OPTED_IN"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {contact.whatsappConsent || "PENDING"}
                      </span>
                      <button
                        onClick={() => {
                          setQuickPhone(contact.phone);
                          setActiveTab("quick-send");
                        }}
                        className="px-2.5 py-1 text-xs font-medium rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer flex items-center gap-1"
                      >
                        <Send className="h-3 w-3 text-emerald-600" />
                        <span>Message</span>
                      </button>
                      <button
                        onClick={() => handleDeleteContact(contact.id, contact.name)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Connect Meta Cloud API Modal */}
      {connectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Connect Your Meta WhatsApp Cloud API Account
                </h3>
              </div>
              <button
                onClick={() => setConnectModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-[11px] text-blue-900 space-y-1">
              <div className="font-semibold">Where to find these in Meta Developer Portal:</div>
              <p>
                Open your Meta App &rarr; <strong>WhatsApp &rarr; API Setup</strong> (or Step 1. Try it out) and copy your <strong>Phone Number ID</strong>, <strong>WABA / Messaging Account ID</strong>, and <strong>Access Token</strong>. Credentials are verified live with Meta and encrypted per workspace.
              </p>
            </div>

            <form onSubmit={handleConnectManualCloudApi} className="space-y-3">
              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Display / Business Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acme Support"
                  value={connSenderName}
                  onChange={(e) => setConnSenderName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Phone Number ID <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="1510769595445730"
                    value={connPhoneNumberId}
                    onChange={(e) => setConnPhoneNumberId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    WhatsApp Business Account ID (WABA)
                  </label>
                  <input
                    type="text"
                    placeholder="1888777575894948"
                    value={connWabaId}
                    onChange={(e) => setConnWabaId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">
                  Meta Cloud API Access Token <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="EAAc..."
                  value={connAccessToken}
                  onChange={(e) => setConnAccessToken(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setConnectModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={connectingAccount}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {connectingAccount ? "Verifying with Meta..." : "Verify & Connect Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Broadcast Modal */}
      {campaignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg p-6 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">
                Launch Live WhatsApp Broadcast
              </h3>
              <button
                onClick={() => setCampaignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 px-2 py-1 cursor-pointer"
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
                  placeholder="e.g. December VIP Offer"
                  value={campName}
                  onChange={(e) => setCampName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Approved Meta Template <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={campTemplateId}
                  onChange={(e) => setCampTemplateId(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                >
                  <option value="">Select an APPROVED template</option>
                  {approvedTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category} • {t.language || "en_US"})
                    </option>
                  ))}
                </select>
                {approvedTemplates.length === 0 && (
                  <p className="text-[11px] text-amber-700 mt-1">
                    No approved templates found yet. Sync templates from Meta in the Templates tab.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1.5">
                  Recipient Audience
                </label>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <button
                    type="button"
                    onClick={() => setCampAudienceMode("contacts")}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                      campAudienceMode === "contacts"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    Contacts Directory ({contacts.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCampAudienceMode("manual")}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium cursor-pointer ${
                      campAudienceMode === "manual"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-800 font-semibold"
                        : "bg-white border-slate-200 text-slate-600"
                    }`}
                  >
                    Manual Numbers
                  </button>
                </div>

                {campAudienceMode === "contacts" ? (
                  <div className="border border-slate-200 rounded-lg p-2.5 max-h-36 overflow-y-auto space-y-1 bg-slate-50/50">
                    {contacts.map((contact) => (
                      <label
                        key={contact.id}
                        className="flex items-center justify-between p-2 rounded-md border bg-white border-slate-200 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            disabled={contact.whatsappConsent === "OPTED_OUT"}
                            checked={selectedContactIds.includes(contact.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedContactIds([...selectedContactIds, contact.id]);
                              } else {
                                setSelectedContactIds(
                                  selectedContactIds.filter((id) => id !== contact.id)
                                );
                              }
                            }}
                          />
                          <span className="font-medium text-slate-900">{contact.name}</span>
                        </div>
                        <span className="font-mono text-[11px] text-emerald-700">
                          {contact.phone}
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <textarea
                    rows={3}
                    required
                    placeholder="+919876543210&#10;+14155552671"
                    value={campRecipientsText}
                    onChange={(e) => setCampRecipientsText(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                )}
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Variable Values (Pipe &apos;|&apos; separated, e.g. {`{{name}}|25% OFF`})
                </label>
                <input
                  type="text"
                  placeholder="Priya|25% OFF|https://xspaceweb.com"
                  value={campVariablesText}
                  onChange={(e) => setCampVariablesText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCampaignModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? "Dispatching..." : "Launch Live Broadcast"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Contact Modal */}
      {addContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-emerald-600" />
                <h3 className="text-sm font-semibold text-slate-900">Add WhatsApp Contact</h3>
              </div>
              <button
                onClick={() => setAddContactModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddContact} className="space-y-3">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  WhatsApp Number (with country code) *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+919876543210"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={newContactEmail}
                  onChange={(e) => setNewContactEmail(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-medium mb-1">Company (Optional)</label>
                <input
                  type="text"
                  value={newContactCompany}
                  onChange={(e) => setNewContactCompany(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAddContactModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingContact}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {addingContact ? "Adding..." : "Save Contact"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create WhatsApp Template Modal with Live Meta Guidance & Validator */}
      {createTemplateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl p-6 shadow-2xl space-y-4 text-xs my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Create Meta-Compliant WhatsApp Template
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Enforces Meta&apos;s official 2025/2026 rules before submitting to your WABA.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setCreateTemplateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 px-2 py-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Meta Official Template Guidelines Strip */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-600">
              <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5 text-blue-600" />
                <span>Meta Approval Rules Checklist:</span>
              </div>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>
                  <strong>Naming:</strong> Lowercase letters, numbers, and underscores only (auto-formatted: <code className="font-mono text-emerald-700">{formatWhatsAppTemplateName(newTmplName || "my_template")}</code>).
                </li>
                <li>
                  <strong>Variables:</strong> Sequential <code className="font-mono">{`{{1}}`}</code>, <code className="font-mono">{`{{2}}`}</code>. Cannot start or end the body with a variable, or put two variables side-by-side.
                </li>
                <li>
                  <strong>Categories:</strong> Utility templates cannot include promotional offers/discounts, or Meta will reject or re-classify them as Marketing.
                </li>
              </ul>
            </div>

            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Template Name *
                  </label>
                  <input
                    type="text"
                    placeholder="order_update_v1"
                    value={newTmplName}
                    onChange={(e) => setNewTmplName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Category
                  </label>
                  <select
                    value={newTmplCategory}
                    onChange={(e) => setNewTmplCategory(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="MARKETING">MARKETING (Promotions)</option>
                    <option value="UTILITY">UTILITY (Transactional Alerts)</option>
                    <option value="AUTHENTICATION">AUTHENTICATION (OTP Codes)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Language Code
                  </label>
                  <select
                    value={newTmplLanguage}
                    onChange={(e) => setNewTmplLanguage(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="en_US">English (en_US)</option>
                    <option value="en">English (en)</option>
                    <option value="en_GB">English UK (en_GB)</option>
                    <option value="hi">Hindi (hi)</option>
                  </select>
                </div>
              </div>

              {/* Optional Header */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">
                    Header Type (Optional)
                  </label>
                  <select
                    value={newTmplHeaderType}
                    onChange={(e) => setNewTmplHeaderType(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                  >
                    <option value="NONE">None</option>
                    <option value="TEXT">Text (max 60 chars)</option>
                    <option value="IMAGE">Image Header</option>
                    <option value="VIDEO">Video Header</option>
                    <option value="DOCUMENT">Document Header</option>
                  </select>
                </div>
                {newTmplHeaderType === "TEXT" && (
                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-medium mb-1">
                      Header Text (max 60 chars)
                    </label>
                    <input
                      type="text"
                      maxLength={60}
                      placeholder="Order Confirmation"
                      value={newTmplHeaderText}
                      onChange={(e) => setNewTmplHeaderText(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                    />
                  </div>
                )}
                {["IMAGE", "VIDEO", "DOCUMENT"].includes(newTmplHeaderType) && (
                  <div className="sm:col-span-2">
                    <label className="block text-slate-700 font-medium mb-1">
                      Default Public HTTPS Media URL
                    </label>
                    <input
                      type="url"
                      placeholder="https://..."
                      value={newTmplHeaderMediaUrl}
                      onChange={(e) => setNewTmplHeaderMediaUrl(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                    />
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-700 font-medium">
                    Template Body * ({newTmplBody.length}/1024)
                  </label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setNewTmplBody((prev) => prev + ` {{${num}}}`)}
                        className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-bold cursor-pointer"
                      >
                        +{`{{${num}}}`}
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  rows={4}
                  placeholder="Hi {{1}}, your order {{2}} has been confirmed and will arrive on {{3}}. Thank you for shopping with us."
                  value={newTmplBody}
                  onChange={(e) => setNewTmplBody(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Footer Text (Optional, max 60 chars, no variables)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  placeholder="Reply STOP to opt out"
                  value={newTmplFooterText}
                  onChange={(e) => setNewTmplFooterText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>

              {newTmplVariables.length > 0 && (
                <div className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-semibold text-slate-800 text-[11px] block">
                    Mandatory Sample Values for Meta Review ({newTmplVariables.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {newTmplVariables.map((v, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 bg-white p-2 rounded-lg border border-slate-200"
                      >
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-mono font-bold text-[10px]">
                          {`{{${i + 1}}}`}
                        </span>
                        <input
                          type="text"
                          value={v.sample}
                          onChange={(e) => {
                            const updated = [...newTmplVariables];
                            updated[i].sample = e.target.value;
                            setNewTmplVariables(updated);
                          }}
                          placeholder="Realistic sample..."
                          className="flex-1 bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-900 text-[11px]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Meta Rule Validation Feedback */}
              {(templateValidation.errors.length > 0 ||
                templateValidation.warnings.length > 0) && (
                <div className="space-y-1.5">
                  {templateValidation.errors.map((err, i) => (
                    <div
                      key={`err-${i}`}
                      className="flex items-start gap-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px]"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{err}</span>
                    </div>
                  ))}
                  {templateValidation.warnings.map((warn, i) => (
                    <div
                      key={`warn-${i}`}
                      className="flex items-start gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px]"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateTemplateModalOpen(false)}
                  className="px-3.5 py-2 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={savingTemplate || !templateValidation.valid}
                  onClick={() => handleSaveTemplate(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  disabled={savingTemplate || !templateValidation.valid || !activeAccount?.wabaId}
                  onClick={() => handleSaveTemplate(true)}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  {savingTemplate ? "Submitting..." : "Save & Submit to Meta"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
