import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    let auth;
    try {
      auth = await requireAuth();
    } catch {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const workspaceId = auth.workspace.id;
    const origin =
      process.env.APP_BASE_URL ||
      process.env.NEXT_PUBLIC_APP_URL ||
      new URL(req.url).origin;

    const [
      waAccountsCount,
      metaSocialCount,
      verifiedDomainsCount,
      totalDomainsCount,
      verifiedEmailsCount,
      resendWebhookEventsCount,
    ] = await Promise.all([
      prisma.whatsAppAccount.count({ where: { workspaceId, status: "ACTIVE" } }),
      prisma.socialAccount.count({
        where: {
          workspaceId,
          status: "ACTIVE",
          provider: { in: ["FACEBOOK", "INSTAGRAM"] },
        },
      }),
      prisma.sendingDomain.count({ where: { workspaceId, status: "VERIFIED" } }),
      prisma.sendingDomain.count({ where: { workspaceId } }),
      prisma.verificationResult.count({ where: { workspaceId } }),
      prisma.emailWebhookEvent.count({ where: { workspaceId } }),
    ]);

    const cloudinaryConfigured = Boolean(
      (process.env.CLOUDINARY_CLOUD_NAME || process.env.cloudinary_cloud_name) &&
        (process.env.CLOUDINARY_API_KEY || process.env.cloudinary_api_key) &&
        (process.env.CLOUDINARY_API_SECRET || process.env.cloudinary_api_secret)
    );

    const metaAppConfigured = Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET);

    return NextResponse.json({
      success: true,
      origin,
      integrations: [
        {
          id: "whatsapp_cloud",
          name: "Meta WhatsApp Cloud API",
          category: "Messaging",
          status: waAccountsCount > 0 ? "CONNECTED" : metaAppConfigured ? "READY" : "NOT_CONFIGURED",
          configured: metaAppConfigured || Boolean(process.env.WHATSAPP_ACCESS_TOKEN),
          workspaceCountLabel: `${waAccountsCount} active WABA sender${waAccountsCount === 1 ? "" : "s"}`,
          description:
            "Multi-tenant WhatsApp Cloud API messaging, template sync/approval, and live delivery webhooks.",
          href: "/dashboard/whatsapp",
          actionLabel: waAccountsCount > 0 ? "Manage WhatsApp" : "Connect WABA",
          comingSoon: false,
        },
        {
          id: "meta_social",
          name: "Meta Social (Facebook & Instagram)",
          category: "Social Publishing",
          status: metaSocialCount > 0 ? "CONNECTED" : metaAppConfigured ? "READY" : "NOT_CONFIGURED",
          configured: metaAppConfigured,
          workspaceCountLabel: `${metaSocialCount} connected page${metaSocialCount === 1 ? "" : "s"}/IG`,
          description:
            "OAuth 2.0 Graph API v21.0 publishing to Facebook Pages and linked Instagram Business profiles.",
          href: "/dashboard/social/accounts",
          actionLabel: metaSocialCount > 0 ? "Manage Social Accounts" : "Connect via OAuth",
          comingSoon: false,
        },
        {
          id: "resend",
          name: "Resend Email Pipeline",
          category: "Email Delivery",
          status:
            verifiedDomainsCount > 0
              ? "CONNECTED"
              : Boolean(process.env.RESEND_API_KEY)
              ? "READY"
              : "NOT_CONFIGURED",
          configured: Boolean(process.env.RESEND_API_KEY),
          workspaceCountLabel: `${verifiedDomainsCount}/${totalDomainsCount} verified domains`,
          description:
            "Transactional and campaign email dispatch with SPF/DKIM/DMARC domain verification and webhook tracking.",
          href: "/dashboard/email-marketing/deliverability",
          actionLabel: "Manage Sending Domains",
          comingSoon: false,
        },
        {
          id: "reoon",
          name: "Reoon Email Verification",
          category: "Deliverability",
          status: Boolean(process.env.REOON_API_KEY) ? "CONNECTED" : "NOT_CONFIGURED",
          configured: Boolean(process.env.REOON_API_KEY),
          workspaceCountLabel: `${verifiedEmailsCount} emails verified`,
          description:
            "Single and bulk email hygiene checks with disposable, role-account, and syntax/MX scoring.",
          href: "/dashboard/email-verification/settings",
          actionLabel: "Verification Settings",
          comingSoon: false,
        },
        {
          id: "cloudinary",
          name: "Cloudinary Media CDN",
          category: "Media Hosting",
          status: cloudinaryConfigured ? "CONNECTED" : "NOT_CONFIGURED",
          configured: cloudinaryConfigured,
          workspaceCountLabel: cloudinaryConfigured ? "Public HTTPS CDN active" : "Keys missing",
          description:
            "Hosts public HTTPS image assets required by Facebook Pages, Instagram, and WhatsApp media headers.",
          href: "/dashboard/social/composer",
          actionLabel: "Use in Composer",
          comingSoon: false,
        },
        {
          id: "linkedin_x",
          name: "LinkedIn & X (Twitter)",
          category: "Social Publishing",
          status: "COMING_SOON",
          configured: false,
          workspaceCountLabel: "Coming Soon",
          description: "Direct profile posts, company pages, and threads via OAuth 2.0.",
          href: "/dashboard/social/accounts",
          actionLabel: "Coming Soon",
          comingSoon: true,
        },
        {
          id: "sms_rcs_voice",
          name: "SMS, RCS & Voice Telephony",
          category: "Carrier Channels",
          status: "COMING_SOON",
          configured: false,
          workspaceCountLabel: "Coming Soon",
          description: "Carrier DLT SMS, interactive RCS cards, and outbound automated voice broadcasts.",
          href: "/dashboard",
          actionLabel: "Coming Soon",
          comingSoon: true,
        },
      ],
      webhooks: [
        {
          name: "WhatsApp Cloud API Webhook",
          url: `${origin}/api/webhooks/whatsapp`,
          verifyTokenConfigured: Boolean(process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN),
          description: "Receives delivery/read status updates and opt-out STOP messages from Meta.",
        },
        {
          name: "Resend Email Webhook",
          url: `${origin}/api/webhooks/resend`,
          verifyTokenConfigured: true,
          description: `Receives delivery, bounce, open, and complaint events (${resendWebhookEventsCount} logged).`,
        },
      ],
    });
  } catch (error: any) {
    console.error("Integrations API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load integrations" },
      { status: 500 }
    );
  }
}
