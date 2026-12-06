import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type ReportType =
  | "contacts_consent"
  | "email_campaigns"
  | "whatsapp_campaigns"
  | "social_posts"
  | "suppression";

function escapeCsvCell(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function toCsv(headers: string[], rows: Array<Array<unknown>>): string {
  const lines = [headers.map(escapeCsvCell).join(",")];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(","));
  }
  return lines.join("\n");
}

async function generateReportData(
  workspaceId: string,
  type: ReportType,
  takeLimit?: number
): Promise<{
  title: string;
  headers: string[];
  rows: Array<Array<string | number>>;
  totalAvailable: number;
}> {
  if (type === "contacts_consent") {
    const [totalAvailable, items] = await Promise.all([
      prisma.contact.count({ where: { workspaceId, isArchived: false } }),
      prisma.contact.findMany({
        where: { workspaceId, isArchived: false },
        orderBy: { createdAt: "desc" },
        ...(takeLimit ? { take: takeLimit } : {}),
        select: {
          name: true,
          email: true,
          phone: true,
          company: true,
          jobTitle: true,
          verificationStatus: true,
          subscriptionStatus: true,
          whatsappConsent: true,
          tags: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      title: "Contacts & Channel Consent Report",
      totalAvailable,
      headers: [
        "Name",
        "Email",
        "Phone",
        "Company",
        "Job Title",
        "Verification",
        "Email Subscription",
        "WhatsApp Consent",
        "Tags",
        "Created At",
      ],
      rows: items.map((c) => [
        c.name || "",
        c.email,
        c.phone || "",
        c.company || "",
        c.jobTitle || "",
        c.verificationStatus,
        c.subscriptionStatus,
        c.whatsappConsent,
        c.tags.join("; "),
        c.createdAt.toISOString(),
      ]),
    };
  }

  if (type === "email_campaigns") {
    const [totalAvailable, items] = await Promise.all([
      prisma.campaign.count({ where: { workspaceId, isArchived: false } }),
      prisma.campaign.findMany({
        where: { workspaceId, isArchived: false },
        orderBy: { createdAt: "desc" },
        ...(takeLimit ? { take: takeLimit } : {}),
        select: {
          name: true,
          status: true,
          fromEmail: true,
          subject: true,
          totalRecipients: true,
          submittedCount: true,
          deliveredCount: true,
          openedCount: true,
          clickedCount: true,
          bouncedCount: true,
          unsubscribedCount: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      title: "Email Campaigns Delivery Report",
      totalAvailable,
      headers: [
        "Campaign",
        "Status",
        "From Email",
        "Subject",
        "Recipients",
        "Submitted",
        "Delivered",
        "Opened",
        "Clicked",
        "Bounced",
        "Unsubscribed",
        "Created At",
      ],
      rows: items.map((c) => [
        c.name,
        c.status,
        c.fromEmail,
        c.subject,
        c.totalRecipients,
        c.submittedCount,
        c.deliveredCount,
        c.openedCount,
        c.clickedCount,
        c.bouncedCount,
        c.unsubscribedCount,
        c.createdAt.toISOString(),
      ]),
    };
  }

  if (type === "whatsapp_campaigns") {
    const [totalAvailable, items] = await Promise.all([
      prisma.whatsAppCampaign.count({ where: { workspaceId } }),
      prisma.whatsAppCampaign.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
        ...(takeLimit ? { take: takeLimit } : {}),
        select: {
          name: true,
          mode: true,
          status: true,
          totalRecipients: true,
          sentCount: true,
          deliveredCount: true,
          readCount: true,
          failedCount: true,
          sentAt: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      title: "WhatsApp Cloud API Broadcast Report",
      totalAvailable,
      headers: [
        "Broadcast Name",
        "Mode",
        "Status",
        "Recipients",
        "Sent",
        "Delivered",
        "Read",
        "Failed",
        "Sent At",
      ],
      rows: items.map((c) => [
        c.name,
        c.mode,
        c.status,
        c.totalRecipients,
        c.sentCount,
        c.deliveredCount,
        c.readCount,
        c.failedCount,
        (c.sentAt || c.createdAt).toISOString(),
      ]),
    };
  }

  if (type === "social_posts") {
    const [totalAvailable, items] = await Promise.all([
      prisma.socialPost.count({ where: { workspaceId } }),
      prisma.socialPost.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
        ...(takeLimit ? { take: takeLimit } : {}),
        select: {
          title: true,
          content: true,
          status: true,
          publishedAt: true,
          createdAt: true,
          targets: {
            select: {
              status: true,
              providerUrl: true,
              account: { select: { provider: true, name: true } },
            },
          },
        },
      }),
    ]);

    return {
      title: "Social Publishing Report",
      totalAvailable,
      headers: ["Title / Excerpt", "Post Status", "Targets", "Target Statuses", "Published At"],
      rows: items.map((p) => [
        p.title || p.content.slice(0, 80),
        p.status,
        p.targets.map((t) => `${t.account.provider} (${t.account.name})`).join(" | ") || "None",
        p.targets.map((t) => t.status).join(" | ") || "-",
        (p.publishedAt || p.createdAt).toISOString(),
      ]),
    };
  }

  // suppression
  const [totalAvailable, items] = await Promise.all([
    prisma.suppressionEntry.count({ where: { workspaceId } }),
    prisma.suppressionEntry.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "desc" },
      ...(takeLimit ? { take: takeLimit } : {}),
      select: {
        channel: true,
        email: true,
        phone: true,
        reason: true,
        source: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  return {
    title: "Suppression Compliance Report",
    totalAvailable,
    headers: ["Channel", "Email", "Phone", "Reason", "Source", "Status", "Created At"],
    rows: items.map((s) => [
      s.channel,
      s.email || "",
      s.phone || "",
      s.reason,
      s.source,
      s.status,
      s.createdAt.toISOString(),
    ]),
  };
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
    const type = (searchParams.get("type") || "contacts_consent") as ReportType;
    const format = searchParams.get("format") || "json";

    const validTypes: ReportType[] = [
      "contacts_consent",
      "email_campaigns",
      "whatsapp_campaigns",
      "social_posts",
      "suppression",
    ];
    if (!validTypes.includes(type)) {
      return NextResponse.json({ success: false, error: "Invalid report type" }, { status: 400 });
    }

    if (format === "csv") {
      const report = await generateReportData(auth.workspace.id, type);
      const csv = toCsv(report.headers, report.rows);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="nexareach_${type}_${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    const report = await generateReportData(auth.workspace.id, type, 25);
    return NextResponse.json({ success: true, type, ...report });
  } catch (error: any) {
    console.error("Reports API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to generate report" },
      { status: 500 }
    );
  }
}
