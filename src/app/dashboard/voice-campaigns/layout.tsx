import Link from "next/link";
import { PhoneCall, Clock, ArrowLeft, MessageSquare } from "lucide-react";

/**
 * Coming Soon gate for all /dashboard/voice-campaigns/* routes.
 * Preserves existing Voice Campaigns pages, templates, studio, services, and APIs in
 * the repository until a live telephony provider & DLT/KYC verification are connected.
 */
export default function VoiceCampaignsComingSoonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Keep children reference preserved for route tree integrity while disabled.
  void children;

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-2xl border border-slate-200 bg-white shadow-sm p-8 text-center space-y-5">
        <div className="flex items-center justify-center">
          <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs">
            <PhoneCall className="h-7 w-7" />
          </div>
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="h-3.5 w-3.5" />
            <span>Coming Soon</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Voice Campaigns
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed">
            Automated outbound voice broadcasts, speech synthesis studio, and carrier telephony integrations are currently being prepared and will launch once telephony KYC &amp; carrier compliance are connected.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Dashboard</span>
          </Link>
          <Link
            href="/dashboard/whatsapp"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Use Live WhatsApp Cloud API</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
