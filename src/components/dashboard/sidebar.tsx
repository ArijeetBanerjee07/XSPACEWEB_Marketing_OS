"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Mail,
  ShieldCheck,
  Send,
  FileCode2,
  Inbox,
  Radio,
  MessageSquare,
  Share2,
  Smartphone,
  PhoneCall,
  Search,
  Users,
  Layers,
  Sparkles,
  Zap,
  BarChart3,
  FileText,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  LogOut,
  X,
  Calendar,
  PenSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  user?: {
    email: string;
    name: string | null;
  };
  workspace?: {
    id: string;
    name: string;
  };
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ user, workspace, isOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [emailMarketingOpen, setEmailMarketingOpen] = useState(false);
  const [socialOpen, setSocialOpen] = useState(false);

  const isEmailVerification = pathname.startsWith("/dashboard/email-verification");
  const isTemplates = pathname.startsWith("/dashboard/email-marketing/templates");
  const isCampaigns = pathname.startsWith("/dashboard/email-marketing/campaigns");
  const isOverview =
    pathname === "/dashboard/email-marketing/overview" || pathname === "/dashboard/email-marketing";
  const isDeliverability = pathname.startsWith("/dashboard/email-marketing/deliverability");
  const isInbox = pathname.startsWith("/dashboard/email-marketing/inbox");

  const isSocial = pathname.startsWith("/dashboard/social");
  const isSocialPosts = pathname === "/dashboard/social/posts" || pathname === "/dashboard/social";
  const isSocialComposer = pathname.startsWith("/dashboard/social/composer");
  const isSocialCalendar = pathname.startsWith("/dashboard/social/calendar");
  const isSocialAccounts = pathname.startsWith("/dashboard/social/accounts");

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch {
      router.push("/login");
    }
  };

  const navLinkClass = (active: boolean) =>
    cn(
      "flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150",
      active
        ? "bg-[#FDF2F6] text-[#B91C54] font-semibold shadow-2xs"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
    );

  const subLinkClass = (active: boolean) =>
    cn(
      "flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all",
      active
        ? "bg-[#FDF2F6] text-[#B91C54] font-semibold"
        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
    );

  const navContent = (
    <div className="flex flex-col h-full bg-white text-slate-700 border-r border-slate-200/80 select-none">
      {/* Brand Header (GotYourSocials Logo on Crisp White Surface) */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
        <Link href="/dashboard" className="flex items-center gap-2.5 min-w-0">
          <img
            src="/brand/logo-primary.png"
            alt="GotYourSocials"
            className="h-7 w-auto object-contain shrink-0"
          />
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-800 rounded-md hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {/* Core Dashboard */}
        <div>
          <Link
            href="/dashboard"
            onClick={onClose}
            className={navLinkClass(pathname === "/dashboard")}
          >
            <LayoutDashboard
              className={cn(
                "h-4 w-4 shrink-0",
                pathname === "/dashboard" ? "text-[#B91C54]" : "text-slate-400"
              )}
            />
            <span>Dashboard</span>
          </Link>
        </div>

        {/* SECTION: ENGAGE */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1">
            ENGAGE
          </div>

          {/* Email Marketing Parent with Sub-items */}
          <div className="space-y-0.5">
            <button
              onClick={() => setEmailMarketingOpen(!emailMarketingOpen)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer",
                isEmailVerification || isTemplates || isCampaigns || isOverview || isDeliverability || isInbox
                  ? "bg-[#FDF2F6] text-[#B91C54] font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <div className="flex items-center gap-2.5">
                <Mail
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isEmailVerification || isTemplates || isCampaigns || isOverview
                      ? "text-[#B91C54]"
                      : "text-slate-500"
                  )}
                />
                <span>Email Marketing</span>
              </div>
              {emailMarketingOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>

            {emailMarketingOpen && (
              <div className="pl-5 pr-1 pt-1 space-y-0.5 border-l border-slate-200 ml-4">
                <Link
                  href="/dashboard/email-marketing/overview"
                  onClick={onClose}
                  className={subLinkClass(isOverview)}
                >
                  <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                  <span>Overview</span>
                </Link>

                <Link
                  href="/dashboard/email-marketing/campaigns"
                  onClick={onClose}
                  className={subLinkClass(isCampaigns)}
                >
                  <Send className="h-3.5 w-3.5 shrink-0" />
                  <span>Campaigns</span>
                </Link>

                <Link
                  href="/dashboard/email-marketing/templates"
                  onClick={onClose}
                  className={subLinkClass(isTemplates)}
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  <span>Templates</span>
                </Link>

                <Link
                  href="/dashboard/email-verification"
                  onClick={onClose}
                  className={subLinkClass(isEmailVerification)}
                >
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>Email Verification</span>
                </Link>

                <Link
                  href="/dashboard/email-marketing/deliverability"
                  onClick={onClose}
                  className={subLinkClass(isDeliverability)}
                >
                  <Radio className="h-3.5 w-3.5 shrink-0" />
                  <span>Deliverability</span>
                </Link>

                <Link
                  href="/dashboard/email-marketing/inbox"
                  onClick={onClose}
                  className={cn(
                    "flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all",
                    isInbox
                      ? "bg-[#FDF2F6] text-[#B91C54] font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <Inbox className="h-3.5 w-3.5 shrink-0" />
                    <span>Inbox</span>
                  </div>
                  <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    Draft
                  </span>
                </Link>
              </div>
            )}
          </div>

          {/* WhatsApp Marketing */}
          <Link
            href="/dashboard/whatsapp"
            onClick={onClose}
            className={navLinkClass(pathname.startsWith("/dashboard/whatsapp"))}
          >
            <MessageSquare
              className={cn(
                "h-4 w-4 shrink-0",
                pathname.startsWith("/dashboard/whatsapp") ? "text-[#B91C54]" : "text-slate-500"
              )}
            />
            <span>WhatsApp Marketing</span>
          </Link>

          {/* Social Publishing Parent with Sub-items */}
          <div className="space-y-0.5">
            <button
              onClick={() => setSocialOpen(!socialOpen)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer",
                isSocial
                  ? "bg-[#FDF2F6] text-[#B91C54] font-semibold"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              <div className="flex items-center gap-2.5">
                <Share2
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isSocial ? "text-[#B91C54]" : "text-slate-500"
                  )}
                />
                <span>Social Publishing</span>
              </div>
              {socialOpen ? (
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>

            {socialOpen && (
              <div className="pl-5 pr-1 pt-1 space-y-0.5 border-l border-slate-200 ml-4">
                <Link
                  href="/dashboard/social/posts"
                  onClick={onClose}
                  className={subLinkClass(isSocialPosts)}
                >
                  <Send className="h-3.5 w-3.5 shrink-0" />
                  <span>Posts &amp; Approvals</span>
                </Link>

                <Link
                  href="/dashboard/social/composer"
                  onClick={onClose}
                  className={subLinkClass(isSocialComposer)}
                >
                  <PenSquare className="h-3.5 w-3.5 shrink-0" />
                  <span>Post Composer</span>
                </Link>

                <Link
                  href="/dashboard/social/calendar"
                  onClick={onClose}
                  className={subLinkClass(isSocialCalendar)}
                >
                  <Calendar className="h-3.5 w-3.5 shrink-0" />
                  <span>Content Calendar</span>
                </Link>

                <Link
                  href="/dashboard/social/accounts"
                  onClick={onClose}
                  className={subLinkClass(isSocialAccounts)}
                >
                  <Radio className="h-3.5 w-3.5 shrink-0" />
                  <span>Connected Accounts</span>
                </Link>
              </div>
            )}
          </div>

          {/* SMS & RCS (Coming Soon) */}
          <div
            aria-disabled="true"
            title="SMS & RCS is coming soon"
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 cursor-not-allowed select-none"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Smartphone className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate whitespace-nowrap">SMS &amp; RCS</span>
            </div>
            <span className="shrink-0 whitespace-nowrap text-[9px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80">
              Coming Soon
            </span>
          </div>

          {/* Voice Campaigns (Coming Soon) */}
          <div
            aria-disabled="true"
            title="Voice Campaigns is coming soon"
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 cursor-not-allowed select-none"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <PhoneCall className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate whitespace-nowrap">Voice Campaigns</span>
            </div>
            <span className="shrink-0 whitespace-nowrap text-[9px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80">
              Coming Soon
            </span>
          </div>
        </div>

        {/* SECTION: LEADS */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1">
            LEADS
          </div>

          <Link
            href="/dashboard/lead-finder"
            onClick={onClose}
            className={cn(
              "flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-150",
              pathname.startsWith("/dashboard/lead-finder")
                ? "bg-[#FDF2F6] text-[#B91C54] font-semibold shadow-2xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
            )}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Search
                className={cn(
                  "h-4 w-4 shrink-0",
                  pathname.startsWith("/dashboard/lead-finder")
                    ? "text-[#B91C54]"
                    : "text-slate-500"
                )}
              />
              <span>Lead Finder</span>
            </div>
            <span className="shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Live
            </span>
          </Link>

          <Link
            href="/dashboard/contacts"
            onClick={onClose}
            className={navLinkClass(pathname.startsWith("/dashboard/contacts"))}
          >
            <Users
              className={cn(
                "h-4 w-4 shrink-0",
                pathname.startsWith("/dashboard/contacts") ? "text-[#B91C54]" : "text-slate-500"
              )}
            />
            <span>Contacts</span>
          </Link>

          <Link
            href="/dashboard/lists-segments"
            onClick={onClose}
            className={navLinkClass(pathname.startsWith("/dashboard/lists-segments"))}
          >
            <Layers
              className={cn(
                "h-4 w-4 shrink-0",
                pathname.startsWith("/dashboard/lists-segments")
                  ? "text-[#B91C54]"
                  : "text-slate-500"
              )}
            />
            <span>Lists &amp; Segments</span>
          </Link>

          <Link
            href="/dashboard/enrichment"
            onClick={onClose}
            className={navLinkClass(pathname.startsWith("/dashboard/enrichment"))}
          >
            <Sparkles
              className={cn(
                "h-4 w-4 shrink-0",
                pathname.startsWith("/dashboard/enrichment") ? "text-[#B91C54]" : "text-slate-500"
              )}
            />
            <span>Enrichment</span>
          </Link>
        </div>

        {/* SECTION: ANALYTICS */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1">
            ANALYTICS
          </div>

          <Link
            href="/dashboard/analytics"
            onClick={onClose}
            className={navLinkClass(pathname.startsWith("/dashboard/analytics"))}
          >
            <BarChart3
              className={cn(
                "h-4 w-4 shrink-0",
                pathname.startsWith("/dashboard/analytics") ? "text-[#B91C54]" : "text-slate-500"
              )}
            />
            <span>Analytics</span>
          </Link>

          <Link
            href="/dashboard/reports"
            onClick={onClose}
            className={navLinkClass(pathname.startsWith("/dashboard/reports"))}
          >
            <FileText
              className={cn(
                "h-4 w-4 shrink-0",
                pathname.startsWith("/dashboard/reports") ? "text-[#B91C54]" : "text-slate-500"
              )}
            />
            <span>Reports</span>
          </Link>
        </div>

        {/* SECTION: INTEGRATIONS & SYSTEM */}
        <div className="space-y-1">
          <div className="px-3 text-[10px] font-bold tracking-wider text-slate-400 uppercase mb-1">
            INTEGRATIONS &amp; SYSTEM
          </div>

          <Link
            href="/dashboard/integrations"
            onClick={onClose}
            className={navLinkClass(pathname.startsWith("/dashboard/integrations"))}
          >
            <Zap
              className={cn(
                "h-4 w-4 shrink-0",
                pathname.startsWith("/dashboard/integrations")
                  ? "text-[#B91C54]"
                  : "text-slate-500"
              )}
            />
            <span>Integrations</span>
          </Link>

          <Link
            href="/dashboard/email-verification/settings"
            onClick={onClose}
            className={navLinkClass(pathname === "/dashboard/email-verification/settings")}
          >
            <SlidersHorizontal
              className={cn(
                "h-4 w-4 shrink-0",
                pathname === "/dashboard/email-verification/settings"
                  ? "text-[#B91C54]"
                  : "text-slate-500"
              )}
            />
            <span>Verification Settings</span>
          </Link>
        </div>
      </div>

      {/* User Profile Footer (Light Card matching Mockup) */}
      <div className="p-3 border-t border-slate-100 bg-white">
        <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50/80 border border-slate-200/70">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-8 w-8 rounded-full bg-[#B91C54] flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-xs">
              {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-slate-900 truncate">
                {user?.name || workspace?.name || "Marketer"}
              </p>
              <p className="text-[10px] text-slate-500 truncate">
                {user?.email || "user@gotyoursocials.com"}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 text-slate-400 hover:text-[#B91C54] hover:bg-rose-50 rounded-lg transition-colors shrink-0 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col h-screen fixed inset-y-0 left-0 z-30">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
