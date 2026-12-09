import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  DashboardOverviewClient,
  type RecentCampaignRow,
  type TrendBucket,
} from "@/components/dashboard/DashboardOverviewClient";

function formatShortDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
}

function formatFullDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
}

export default async function DashboardPage() {
  const auth = await getAuthContext();
  const workspaceId = auth?.workspace.id;

  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalVerified,
    emailCampaignsCount,
    emailMetricsAgg,
    verifiedDomainsCount,
    contactsCount,
    phoneContactsCount,
    listsCount,
    waAccountsCount,
    waCampaignsCount,
    waMetricsAgg,
    socialAccountsCount,
    socialPostsCount,
    recentEmailCampaigns,
    recentWaCampaigns,
    recentSocialPosts,
    emailHistory,
    waHistory,
    socialHistory,
  ] = workspaceId
    ? await Promise.all([
        prisma.verificationResult.count({ where: { workspaceId } }),
        prisma.campaign.count({ where: { workspaceId, isArchived: false } }),
        prisma.campaign.aggregate({
          where: { workspaceId, isArchived: false },
          _sum: { submittedCount: true, deliveredCount: true, openedCount: true },
        }),
        prisma.sendingDomain.count({ where: { workspaceId, status: "VERIFIED" } }),
        prisma.contact.count({ where: { workspaceId, isArchived: false } }),
        prisma.contact.count({
          where: { workspaceId, isArchived: false, phoneNormalized: { not: null } },
        }),
        prisma.contactList.count({ where: { workspaceId } }),
        prisma.whatsAppAccount.count({ where: { workspaceId, status: "ACTIVE" } }),
        prisma.whatsAppCampaign.count({ where: { workspaceId } }),
        prisma.whatsAppCampaign.aggregate({
          where: { workspaceId },
          _sum: { sentCount: true, deliveredCount: true, readCount: true },
        }),
        prisma.socialAccount.count({
          where: {
            workspaceId,
            status: "ACTIVE",
            provider: { in: ["FACEBOOK", "INSTAGRAM"] },
          },
        }),
        prisma.socialPost.count({ where: { workspaceId } }),
        prisma.campaign.findMany({
          where: { workspaceId, isArchived: false },
          orderBy: { createdAt: "desc" },
          take: 6,
          select: {
            id: true,
            name: true,
            status: true,
            totalRecipients: true,
            submittedCount: true,
            deliveredCount: true,
            openedCount: true,
            clickedCount: true,
            createdAt: true,
          },
        }),
        prisma.whatsAppCampaign.findMany({
          where: { workspaceId },
          orderBy: { createdAt: "desc" },
          take: 6,
          select: {
            id: true,
            name: true,
            status: true,
            totalRecipients: true,
            sentCount: true,
            deliveredCount: true,
            readCount: true,
            createdAt: true,
          },
        }),
        prisma.socialPost.findMany({
          where: { workspaceId },
          orderBy: { createdAt: "desc" },
          take: 6,
          select: {
            id: true,
            title: true,
            content: true,
            status: true,
            createdAt: true,
            targets: {
              select: {
                impressions: true,
                likes: true,
                comments: true,
                account: { select: { provider: true } },
              },
              take: 2,
            },
          },
        }),
        prisma.campaign.findMany({
          where: { workspaceId, isArchived: false, createdAt: { gte: thirtyDaysAgo } },
          select: { createdAt: true, submittedCount: true, totalRecipients: true },
        }),
        prisma.whatsAppCampaign.findMany({
          where: { workspaceId, createdAt: { gte: thirtyDaysAgo } },
          select: { createdAt: true, sentCount: true, totalRecipients: true },
        }),
        prisma.socialPost.findMany({
          where: { workspaceId, createdAt: { gte: thirtyDaysAgo } },
          select: { createdAt: true },
        }),
      ])
    : [
        0,
        0,
        { _sum: { submittedCount: 0, deliveredCount: 0, openedCount: 0 } },
        0,
        0,
        0,
        0,
        0,
        0,
        { _sum: { sentCount: 0, deliveredCount: 0, readCount: 0 } },
        0,
        0,
        [],
        [],
        [],
        [],
        [],
        [],
      ];

  const emailSentTotal = emailMetricsAgg._sum.submittedCount || 0;
  const emailDeliveredTotal = emailMetricsAgg._sum.deliveredCount || 0;
  const waSentTotal = waMetricsAgg._sum.sentCount || 0;
  const waDeliveredTotal = waMetricsAgg._sum.deliveredCount || 0;

  const totalSent = emailSentTotal + waSentTotal;
  const totalDelivered = emailDeliveredTotal + waDeliveredTotal;
  const deliveryRatePct =
    totalSent > 0
      ? Math.min(100, Number(((totalDelivered / totalSent) * 100).toFixed(1)))
      : verifiedDomainsCount > 0 || waAccountsCount > 0
        ? 100
        : 0;

  // Build 7-day trend buckets
  const trend7d: TrendBucket[] = [];
  const bucketIndexByDay = new Map<string, number>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    bucketIndexByDay.set(key, trend7d.length);
    trend7d.push({ label: formatShortDate(d), email: 0, whatsapp: 0, social: 0 });
  }

  for (const c of emailHistory) {
    const idx = bucketIndexByDay.get(c.createdAt.toISOString().slice(0, 10));
    if (idx !== undefined) trend7d[idx].email += Math.max(1, c.submittedCount || c.totalRecipients || 1);
  }
  for (const w of waHistory) {
    const idx = bucketIndexByDay.get(w.createdAt.toISOString().slice(0, 10));
    if (idx !== undefined) trend7d[idx].whatsapp += Math.max(1, w.sentCount || w.totalRecipients || 1);
  }
  for (const s of socialHistory) {
    const idx = bucketIndexByDay.get(s.createdAt.toISOString().slice(0, 10));
    if (idx !== undefined) trend7d[idx].social += 1;
  }

  // Build 30-day trend grouped into 6 five-day intervals
  const trend30d: TrendBucket[] = [];
  for (let b = 0; b < 6; b++) {
    const bucketStart = new Date(thirtyDaysAgo);
    bucketStart.setDate(thirtyDaysAgo.getDate() + b * 5);
    const bucketEnd = new Date(bucketStart);
    bucketEnd.setDate(bucketStart.getDate() + 5);

    let email = 0;
    let whatsapp = 0;
    let social = 0;
    for (const c of emailHistory) {
      if (c.createdAt >= bucketStart && c.createdAt < bucketEnd) {
        email += Math.max(1, c.submittedCount || c.totalRecipients || 1);
      }
    }
    for (const w of waHistory) {
      if (w.createdAt >= bucketStart && w.createdAt < bucketEnd) {
        whatsapp += Math.max(1, w.sentCount || w.totalRecipients || 1);
      }
    }
    for (const s of socialHistory) {
      if (s.createdAt >= bucketStart && s.createdAt < bucketEnd) {
        social += 1;
      }
    }
    trend30d.push({ label: formatShortDate(bucketStart), email, whatsapp, social });
  }

  // Merge recent campaigns across Email, WhatsApp, and Social
  const mergedRecent: Array<RecentCampaignRow & { sortTime: number }> = [
    ...recentEmailCampaigns.map((c) => {
      const baseCount = c.submittedCount || c.totalRecipients || 0;
      const openPct = baseCount > 0 ? `${Math.round((c.openedCount / baseCount) * 100)}% Open` : "Ready";
      const clickPct =
        baseCount > 0 && c.clickedCount > 0
          ? ` • ${Math.round((c.clickedCount / baseCount) * 100)}% Click`
          : "";
      return {
        id: `email-${c.id}`,
        name: c.name,
        channel: "EMAIL" as const,
        audience: c.totalRecipients || c.submittedCount,
        status: c.status,
        dateLabel: formatFullDate(c.createdAt),
        performance: `${openPct}${clickPct}`,
        href: "/dashboard/email-marketing/campaigns",
        sortTime: c.createdAt.getTime(),
      };
    }),
    ...recentWaCampaigns.map((w) => ({
      id: `wa-${w.id}`,
      name: w.name,
      channel: "WHATSAPP" as const,
      audience: w.totalRecipients || w.sentCount,
      status: w.status,
      dateLabel: formatFullDate(w.createdAt),
      performance:
        w.sentCount > 0
          ? `${w.deliveredCount}/${w.sentCount} Delivered${w.readCount > 0 ? ` • ${w.readCount} Read` : ""}`
          : "—",
      href: "/dashboard/whatsapp",
      sortTime: w.createdAt.getTime(),
    })),
    ...recentSocialPosts.map((p) => {
      const provider =
        p.targets[0]?.account?.provider === "INSTAGRAM" ? ("INSTAGRAM" as const) : ("FACEBOOK" as const);
      const label = (p.title || p.content || "Social Post").trim();
      const engagements = p.targets.reduce((sum, t) => sum + t.likes + t.comments, 0);
      const impressions = p.targets.reduce((sum, t) => sum + t.impressions, 0);
      return {
        id: `social-${p.id}`,
        name: label.length > 42 ? `${label.slice(0, 42)}…` : label,
        channel: provider,
        audience: p.targets.length || 1,
        status: p.status,
        dateLabel: formatFullDate(p.createdAt),
        performance:
          impressions > 0 || engagements > 0
            ? `${impressions} Views • ${engagements} Eng.`
            : p.status === "PUBLISHED"
              ? "Live on Feed"
              : "Pending Publish",
        href: "/dashboard/social/posts",
        sortTime: p.createdAt.getTime(),
      };
    }),
  ];

  mergedRecent.sort((a, b) => b.sortTime - a.sortTime);
  const recentCampaigns: RecentCampaignRow[] = mergedRecent.slice(0, 6).map(({ sortTime: _st, ...rest }) => rest);

  return (
    <DashboardOverviewClient
      userName={auth?.user.name || auth?.user.email?.split("@")[0] || "Marketer"}
      kpis={{
        contactsCount,
        phoneContactsCount,
        listsCount,
        campaignsSentTotal: emailCampaignsCount + waCampaignsCount + socialPostsCount,
        deliveryRatePct,
        totalVerified,
        waDeliveredTotal,
        waAccountsCount,
        socialAccountsCount,
        verifiedDomainsCount,
      }}
      trend7d={trend7d}
      trend30d={trend30d}
      channelBreakdown={{
        email: emailCampaignsCount,
        whatsapp: waCampaignsCount,
        social: socialPostsCount,
        others: listsCount + verifiedDomainsCount,
      }}
      recentCampaigns={recentCampaigns}
    />
  );
}
