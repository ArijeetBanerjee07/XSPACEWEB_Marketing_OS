import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaceId = auth.workspace.id;

    const [
      activeAccounts,
      templateCount,
      approvedTemplateCount,
      campaignCount,
      totalMessages,
      deliveredMessages,
      readMessages,
      failedMessages,
      recentCampaigns,
    ] = await Promise.all([
      prisma.whatsAppAccount.findMany({
        where: { workspaceId, status: "ACTIVE" },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          phoneNumber: true,
          senderName: true,
          businessName: true,
          provider: true,
          wabaId: true,
          phoneNumberId: true,
          qualityRating: true,
          isDefault: true,
          status: true,
        },
      }),
      prisma.whatsAppTemplate.count({ where: { workspaceId } }),
      prisma.whatsAppTemplate.count({ where: { workspaceId, status: "APPROVED" } }),
      prisma.whatsAppCampaign.count({ where: { workspaceId } }),
      prisma.whatsAppMessage.count({
        where: { campaign: { workspaceId } },
      }),
      prisma.whatsAppMessage.count({
        where: { campaign: { workspaceId }, status: { in: ["DELIVERED", "READ"] } },
      }),
      prisma.whatsAppMessage.count({
        where: { campaign: { workspaceId }, status: "READ" },
      }),
      prisma.whatsAppMessage.count({
        where: { campaign: { workspaceId }, status: "FAILED" },
      }),
      prisma.whatsAppCampaign.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          account: {
            select: {
              id: true,
              phoneNumber: true,
              senderName: true,
              provider: true,
            },
          },
          template: true,
        },
      }),
    ]);

    const sentOrDelivered = Math.max(0, totalMessages - failedMessages);
    const deliveryRate =
      totalMessages > 0 ? Math.round((sentOrDelivered / totalMessages) * 100) : 100;

    return NextResponse.json({
      success: true,
      connection: {
        isConnected: activeAccounts.length > 0,
        activeAccount: activeAccounts[0] || null,
        accountCount: activeAccounts.length,
      },
      stats: {
        accounts: activeAccounts.length,
        templates: templateCount,
        approvedTemplates: approvedTemplateCount,
        campaigns: campaignCount,
        messagesSent: sentOrDelivered,
        deliveredMessages,
        readMessages,
        failedMessages,
        deliveryRate,
      },
      recentCampaigns,
    });
  } catch (error: any) {
    console.error("WhatsApp overview error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch WhatsApp overview" },
      { status: 500 }
    );
  }
}
