import Link from "next/link";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  ShieldCheck,
  ArrowRight,
  Mail,
  MessageSquare,
  Share2,
  Users,
  Building,
  Smartphone,
  PhoneCall,
  Clock,
  PenSquare,
  Send,
} from "lucide-react";

export default async function DashboardPage() {
  const auth = await getAuthContext();
  const workspaceId = auth?.workspace.id;

  const [
    totalVerified,
    jobsCount,
    emailCampaignsCount,
    verifiedDomainsCount,
    contactsCount,
    phoneContactsCount,
    listsCount,
    segmentsCount,
    waAccountsCount,
    waApprovedTemplatesCount,
    waCampaignsCount,
    waMetricsAgg,
    socialAccountsCount,
    socialPublishedCount,
    socialScheduledCount,
  ] = workspaceId
    ? await Promise.all([
        prisma.verificationResult.count({ where: { workspaceId } }),
        prisma.verificationJob.count({ where: { workspaceId } }),
        prisma.campaign.count({ where: { workspaceId, isArchived: false } }),
        prisma.sendingDomain.count({ where: { workspaceId, status: "VERIFIED" } }),
        prisma.contact.count({ where: { workspaceId, isArchived: false } }),
        prisma.contact.count({
          where: { workspaceId, isArchived: false, phoneNormalized: { not: null } },
        }),
        prisma.contactList.count({ where: { workspaceId } }),
        prisma.segment.count({ where: { workspaceId } }),
        prisma.whatsAppAccount.count({ where: { workspaceId, status: "ACTIVE" } }),
        prisma.whatsAppTemplate.count({ where: { workspaceId, status: "APPROVED" } }),
        prisma.whatsAppCampaign.count({ where: { workspaceId } }),
        prisma.whatsAppCampaign.aggregate({
          where: { workspaceId },
          _sum: { sentCount: true, deliveredCount: true },
        }),
        prisma.socialAccount.count({
          where: {
            workspaceId,
            status: "ACTIVE",
            provider: { in: ["FACEBOOK", "INSTAGRAM"] },
          },
        }),
        prisma.socialPost.count({ where: { workspaceId, status: "PUBLISHED" } }),
        prisma.socialPost.count({ where: { workspaceId, status: "SCHEDULED" } }),
      ])
    : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, { _sum: { sentCount: 0, deliveredCount: 0 } }, 0, 0, 0];

  const waSentTotal = waMetricsAgg._sum.sentCount || 0;
  const waDeliveredTotal = waMetricsAgg._sum.deliveredCount || 0;

  return (
    <div className="p-6 md:p-8 space-y-7 max-w-7xl mx-auto w-full">
      {/* Welcome Banner (Aligned with GotYourSocials Brand) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#061124] via-[#0B1B36] to-[#13294B] p-6 md:p-8 text-white shadow-lg border border-slate-800">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gradient-to-br from-[#EC4899]/20 to-[#F97316]/20 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-slate-100 text-xs font-semibold border border-white/15">
              <img
                src="/brand/logo-mark-white.png"
                alt=""
                className="h-3.5 w-3.5 object-contain"
                aria-hidden="true"
              />
              <span>GotYourSocials • Marketing Without Multitasking</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Welcome, {auth?.user.name || "Marketer"}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Manage verified audiences, WhatsApp Cloud API broadcasts, Meta social publishing, and email deliverability from one unified workspace.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <Link
                href="/dashboard/whatsapp"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-all"
              >
                <MessageSquare className="h-4 w-4" />
                Open WhatsApp Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/social/composer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-gradient-to-r from-[#DB2777] to-[#F97316] hover:opacity-95 text-white text-xs font-semibold shadow-md shadow-pink-600/20 transition-all"
              >
                <PenSquare className="h-4 w-4" />
                Create Social Post
              </Link>
              <Link
                href="/dashboard/email-marketing"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/15 transition-all"
              >
                <Send className="h-3.5 w-3.5" />
                Email Campaigns
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2.5 shrink-0">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 text-white text-xs font-medium border border-white/15">
              <Building className="h-3.5 w-3.5 text-[#FB923C]" />
              <span>Workspace: {auth?.workspace.name}</span>
            </div>
            <div className="text-[11px] text-slate-300/90 px-1">
              Active Channels: Email • WhatsApp Cloud API • Facebook &amp; Instagram
            </div>
          </div>
        </div>
      </div>

      {/* Live Workspace KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/dashboard/contacts"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-blue-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Workspace Contacts</span>
            <Users className="h-4 w-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{contactsCount}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {phoneContactsCount} phone-ready • {listsCount} lists
          </div>
        </Link>

        <Link
          href="/dashboard/whatsapp"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-emerald-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>WhatsApp Cloud API</span>
            <MessageSquare className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {waAccountsCount} <span className="text-xs font-medium text-slate-500">sender{waAccountsCount === 1 ? "" : "s"}</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {waApprovedTemplatesCount} approved templates • {waSentTotal} sent
          </div>
        </Link>

        <Link
          href="/dashboard/social/accounts"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-sky-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Meta Social Channels</span>
            <Share2 className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {socialAccountsCount} <span className="text-xs font-medium text-slate-500">authorized</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {socialPublishedCount} published • {socialScheduledCount} scheduled
          </div>
        </Link>

        <Link
          href="/dashboard/email-verification"
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-indigo-300 transition-all"
        >
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Email &amp; Verification</span>
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalVerified}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {emailCampaignsCount} campaigns • {verifiedDomainsCount} verified domain{verifiedDomainsCount === 1 ? "" : "s"}
          </div>
        </Link>
      </div>

      {/* Active Channels & Core Modules */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Active Workspace Modules
          </h2>
          <span className="text-xs text-slate-500">
            Workspace-isolated data &amp; encrypted provider tokens
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* 1. WhatsApp Marketing */}
          <div className="rounded-xl border border-emerald-200/80 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-emerald-300 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {waAccountsCount > 0 ? "WABA Connected" : "Setup Available"}
                </span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  WhatsApp Marketing
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Connect your Meta WhatsApp Business Account, sync &amp; validate Meta templates, run quick live sends, and launch broadcasts.
                </p>
              </div>
              <div className="pt-2 grid grid-cols-3 gap-2 text-xs text-slate-600">
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{waApprovedTemplatesCount}</div>
                  <div className="text-[11px] text-slate-500">Approved</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{waCampaignsCount}</div>
                  <div className="text-[11px] text-slate-500">Broadcasts</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{waDeliveredTotal}</div>
                  <div className="text-[11px] text-slate-500">Delivered</div>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
              <Link
                href="/dashboard/whatsapp"
                className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1.5"
              >
                Open WhatsApp Cloud API
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <span className="text-[11px] text-slate-400">Graph API v21.0</span>
            </div>
          </div>

          {/* 2. Social Publishing */}
          <div className="rounded-xl border border-sky-200/80 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-sky-300 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Share2 className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                  Meta OAuth Live
                </span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Social Publishing
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Publish posts and uploaded media directly to your authorized Facebook Pages and Instagram Business profiles. LinkedIn &amp; X are coming soon.
                </p>
              </div>
              <div className="pt-2 grid grid-cols-3 gap-2 text-xs text-slate-600">
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{socialAccountsCount}</div>
                  <div className="text-[11px] text-slate-500">Channels</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{socialPublishedCount}</div>
                  <div className="text-[11px] text-slate-500">Published</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{socialScheduledCount}</div>
                  <div className="text-[11px] text-slate-500">Scheduled</div>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
              <Link
                href="/dashboard/social/composer"
                className="text-xs font-semibold text-sky-700 hover:text-sky-800 flex items-center gap-1.5"
              >
                Open Post Composer
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/social/accounts"
                className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
              >
                Manage Accounts
              </Link>
            </div>
          </div>

          {/* 3. Email Marketing & Verification */}
          <div className="rounded-xl border border-blue-200/80 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-blue-300 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Mail className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Active
                </span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Email Marketing &amp; Verification
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Deterministic email hygiene via Reoon, suppression enforcement, verified Resend sending domains, and HTML campaign broadcasts.
                </p>
              </div>
              <div className="pt-2 grid grid-cols-3 gap-2 text-xs text-slate-600">
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{totalVerified}</div>
                  <div className="text-[11px] text-slate-500">Verified</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{jobsCount}</div>
                  <div className="text-[11px] text-slate-500">Verify Jobs</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{emailCampaignsCount}</div>
                  <div className="text-[11px] text-slate-500">Campaigns</div>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
              <Link
                href="/dashboard/email-marketing"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5"
              >
                Open Email Marketing
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/email-verification"
                className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
              >
                Email Verification
              </Link>
            </div>
          </div>

          {/* 4. Audience & CRM */}
          <div className="rounded-xl border border-indigo-200/80 bg-white p-6 shadow-xs flex flex-col justify-between hover:border-indigo-300 transition-all">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-10 w-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Users className="h-5 w-5" />
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Audience CRM
                </span>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Contacts, Lists &amp; Segments
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Manage workspace contacts, import CSV/XLSX audiences, track channel opt-in consent, and target static lists or dynamic segments.
                </p>
              </div>
              <div className="pt-2 grid grid-cols-3 gap-2 text-xs text-slate-600">
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{contactsCount}</div>
                  <div className="text-[11px] text-slate-500">Contacts</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{listsCount}</div>
                  <div className="text-[11px] text-slate-500">Lists</div>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                  <div className="font-bold text-slate-900">{segmentsCount}</div>
                  <div className="text-[11px] text-slate-500">Segments</div>
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between">
              <Link
                href="/dashboard/contacts"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5"
              >
                Manage Contacts
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/lists-segments"
                className="text-[11px] font-medium text-slate-500 hover:text-slate-800"
              >
                Lists &amp; Segments
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Roadmap Strip */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-amber-600" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Coming Soon Channels
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                <Smartphone className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">SMS &amp; RCS</div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Carrier DLT templates &amp; interactive RCS cards.
                </p>
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Coming Soon
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                <PhoneCall className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">Voice Campaigns</div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Automated voice broadcasts &amp; telephony compliance.
                </p>
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Coming Soon
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="h-9 w-9 rounded-lg bg-white border border-slate-200 text-slate-500 flex items-center justify-center shrink-0">
                <Share2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-800">LinkedIn &amp; X</div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Direct profile updates, threads &amp; multi-channel publishing.
                </p>
              </div>
            </div>
            <span className="shrink-0 whitespace-nowrap text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Coming Soon
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
