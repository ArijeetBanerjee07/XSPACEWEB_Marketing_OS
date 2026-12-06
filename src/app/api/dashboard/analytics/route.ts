import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getStartDate(range: string): Date | null {
  const now = Date.now();
  switch (range) {
    case "7d":
      return new Date(now - 7 * 24 * 60 * 60 * 1000);
    case "30d":
      return new Date(now - 30 * 24 * 60 * 60 * 1000);
    case "90d":
      return new Date(now - 90 * 24 * 60 * 60 * 1000);
    case "all":
    default:
      return null;
  }
}

export async function GET(req: NextRequest) {
  try {
    let auth;
    try {
      auth = await requireAuth();
    } catch {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "30d";
    const startDate = getStartDate(range);
    const workspaceId = auth.workspace.id;
    const dateFilter = startDate ? { gte: startDate } : undefined;

    const [
      emailAgg,
      emailCampaignCount,
      recentEmailCampaigns,
      waAgg,
      waCampaignCount,
      waSendersCount,
      waApprovedTemplates,
      recentWaCampaigns,
      socialPostsByStatus,
      socialTargets,
      contactsByVerification,
      suppressionsCount,
      subscribedEmailCount,
      waOptedInCount,
      totalContactsCount,
    ] = await Promise.all([
      prisma.campaign.aggregate({
        where: {
          workspaceId,
          isArchived: false,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
        _sum: {
          submittedCount: true,
          deliveredCount: true,
          openedCount: true,
          clickedCount: true,
          bouncedCount: true,
          unsubscribedCount: true,
          failedCount: true,
        },
      }),
      prisma.campaign.count({
        where: {
          workspaceId,
          isArchived: false,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
      }),
      prisma.campaign.findMany({
        where: {
          workspaceId,
          isArchived: false,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          name: true,
          status: true,
          submittedCount: true,
          deliveredCount: true,
          openedCount: true,
          clickedCount: true,
          bouncedCount: true,
          createdAt: true,
        },
      }),
      prisma.whatsAppCampaign.aggregate({
        where: {
          workspaceId,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
        _sum: {
          totalRecipients: true,
          sentCount: true,
          deliveredCount: true,
          readCount: true,
          failedCount: true,
        },
      }),
      prisma.whatsAppCampaign.count({
        where: {
          workspaceId,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
      }),
      prisma.whatsAppAccount.count({ where: { workspaceId, status: "ACTIVE" } }),
      prisma.whatsAppTemplate.count({ where: { workspaceId, status: "APPROVED" } }),
      prisma.whatsAppCampaign.findMany({
        where: {
          workspaceId,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          name: true,
          mode: true,
          status: true,
          sentCount: true,
          deliveredCount: true,
          readCount: true,
          failedCount: true,
          createdAt: true,
        },
      }),
      prisma.socialPost.groupBy({
        by: ["status"],
        where: {
          workspaceId,
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
        _count: { _all: true },
      }),
      prisma.socialPostTarget.findMany({
        where: {
          post: {
            workspaceId,
            ...(dateFilter ? { createdAt: dateFilter } : {}),
          },
        },
        select: {
          status: true,
          impressions: true,
          likes: true,
          comments: true,
          shares: true,
          clicks: true,
          account: { select: { provider: true } },
        },
      }),
      prisma.contact.groupBy({
        by: ["verificationStatus"],
        where: { workspaceId, isArchived: false },
        _count: { _all: true },
      }),
      prisma.suppressionEntry.count({ where: { workspaceId, status: "ACTIVE" } }),
      prisma.contact.count({
        where: { workspaceId, isArchived: false, subscriptionStatus: "SUBSCRIBED" },
      }),
      prisma.contact.count({
        where: { workspaceId, isArchived: false, whatsappConsent: "OPTED_IN" },
      }),
      prisma.contact.count({ where: { workspaceId, isArchived: false } }),
    ]);

    const emailSent = emailAgg._sum.submittedCount || 0;
    const emailDelivered = emailAgg._sum.deliveredCount || 0;
    const emailOpened = emailAgg._sum.openedCount || 0;
    const emailClicked = emailAgg._sum.clickedCount || 0;
    const emailBounced = emailAgg._sum.bouncedCount || 0;
    const emailUnsubscribed = emailAgg._sum.unsubscribedCount || 0;

    const waSent = waAgg._sum.sentCount || 0;
    const waDelivered = waAgg._sum.deliveredCount || 0;
    const waRead = waAgg._sum.readCount || 0;
    const waFailed = waAgg._sum.failedCount || 0;

    const socialByStatus: Record<string, number> = {};
    for (const row of socialPostsByStatus) {
      socialByStatus[row.status] = row._count._all;
    }

    const socialByProvider: Record<
      string,
      { published: number; failed: number; impressions: number; engagements: number; clicks: number }
    > = {};
    let totalSocialImpressions = 0;
    let totalSocialEngagements = 0;
    for (const t of socialTargets) {
      const prov = t.account?.provider || "OTHER";
      if (!socialByProvider[prov]) {
        socialByProvider[prov] = { published: 0, failed: 0, impressions: 0, engagements: 0, clicks: 0 };
      }
      if (t.status === "PUBLISHED") socialByProvider[prov].published += 1;
      if (t.status === "FAILED") socialByProvider[prov].failed += 1;
      const eng = (t.likes || 0) + (t.comments || 0) + (t.shares || 0);
      socialByProvider[prov].impressions += t.impressions || 0;
      socialByProvider[prov].engagements += eng;
      socialByProvider[prov].clicks += t.clicks || 0;
      totalSocialImpressions += t.impressions || 0;
      totalSocialEngagements += eng;
    }

    const verificationMap: Record<string, number> = {
      VALID: 0,
      RISKY: 0,
      INVALID: 0,
      UNVERIFIED: 0,
      UNKNOWN: 0,
    };
    for (const row of contactsByVerification) {
      verificationMap[row.verificationStatus] = row._count._all;
    }

    return NextResponse.json({
      success: true,
      range,
      data: {
        email: {
          campaignsCount: emailCampaignCount,
          sent: emailSent,
          delivered: emailDelivered,
          opened: emailOpened,
          clicked: emailClicked,
          bounced: emailBounced,
          unsubscribed: emailUnsubscribed,
          deliveryRate: emailSent > 0 ? Math.round((emailDelivered / emailSent) * 1000) / 10 : 0,
          openRate: emailDelivered > 0 ? Math.round((emailOpened / emailDelivered) * 1000) / 10 : 0,
          clickRate: emailDelivered > 0 ? Math.round((emailClicked / emailDelivered) * 1000) / 10 : 0,
          recentCampaigns: recentEmailCampaigns,
        },
        whatsapp: {
          campaignsCount: waCampaignCount,
          activeSenders: waSendersCount,
          approvedTemplates: waApprovedTemplates,
          sent: waSent,
          delivered: waDelivered,
          read: waRead,
          failed: waFailed,
          deliveryRate: waSent > 0 ? Math.round((waDelivered / waSent) * 1000) / 10 : 0,
          readRate: waDelivered > 0 ? Math.round((waRead / waDelivered) * 1000) / 10 : 0,
          recentCampaigns: recentWaCampaigns,
        },
        social: {
          publishedPosts: socialByStatus.PUBLISHED || 0,
          scheduledPosts: socialByStatus.SCHEDULED || 0,
          draftPosts: socialByStatus.DRAFT || 0,
          failedPosts: socialByStatus.FAILED || 0,
          totalImpressions: totalSocialImpressions,
          totalEngagements: totalSocialEngagements,
          byProvider: socialByProvider,
        },
        audience: {
          totalContacts: totalContactsCount,
          subscribedEmailCount,
          waOptedInCount,
          suppressionsCount,
          verificationBreakdown: verificationMap,
        },
      },
    });
  } catch (error: any) {
    console.error("Analytics API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to load analytics" },
      { status: 500 }
    );
  }
}
