"use client";

import { Menu, Search, HelpCircle, ShieldCheck, Bell } from "lucide-react";
import Link from "next/link";

interface HeaderProps {
  user?: {
    email: string;
    name: string | null;
  };
  workspace?: {
    id: string;
    name: string;
  };
  onOpenMobileMenu?: () => void;
}

export function Header({
  user,
  workspace,
  onOpenMobileMenu,
}: HeaderProps) {
  return (
    <header className="h-14 border-b border-slate-200/70 bg-white/90 backdrop-blur-md sticky top-0 z-20 px-4 md:px-8 flex items-center justify-between gap-4">
      {/* Left side: Mobile trigger & Workspace badge */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-[#061124] truncate">
            {workspace?.name || "GotYourSocials Workspace"}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/80">
            <ShieldCheck className="h-3 w-3 text-emerald-600" />
            <span>Reoon Active</span>
          </span>
        </div>
      </div>

      {/* Right side: Quick search link, help, notifications & profile */}
      <div className="flex items-center gap-2.5 shrink-0">
        <Link
          href="/dashboard/contacts"
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/90 text-xs text-slate-500 transition-colors w-52 md:w-64"
        >
          <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span className="truncate">Search campaigns, contacts...</span>
        </Link>

        <Link
          href="/dashboard/reports"
          title="Reports & Export"
          className="p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#B91C54] transition-colors relative"
        >
          <Bell className="h-4 w-4" />
        </Link>

        <Link
          href="/dashboard/email-verification/settings"
          title="Verification & Workspace Config"
          className="p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#B91C54] transition-colors"
        >
          <HelpCircle className="h-4 w-4" />
        </Link>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200/80">
          <div className="h-8 w-8 rounded-full bg-[#B91C54] flex items-center justify-center text-xs font-bold text-white shadow-xs">
            {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
          </div>
          <div className="hidden lg:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-800 leading-tight">
              {user?.name || "Marketer"}
            </span>
            <span className="text-[10px] text-slate-500 leading-tight truncate max-w-[130px]">
              {user?.email || "user@gotyoursocials.com"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
