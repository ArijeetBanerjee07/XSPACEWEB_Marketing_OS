import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Fast2SMSService } from "@/lib/services/fast2sms";

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workspaceId = auth.workspace.id;

    const [
      wallet,
      accountCount,
      templateCount,
      campaignCount,
      totalMessages,
      deliveredMessages,
      recentCampaigns,
    ] = await Promise.all([
      Fast2SMSService.getWalletBalance(),
      prisma.whatsAppAccount.count({ where: { workspaceId } }),
      prisma.whatsAppTemplate.count({ where: { workspaceId } }),
      prisma.whatsAppCampaign.count({ where: { workspaceId } }),
      prisma.whatsAppMessage.count({
        where: { campaign: { workspaceId } },
      }),
      prisma.whatsAppMessage.count({
        where: { campaign: { workspaceId }, status: "DELIVERED" },
      }),
      prisma.whatsAppCampaign.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          account: true,
          template: true,
        },
      }),
    ]);

    const deliveryRate =
      totalMessages > 0 ? Math.round((deliveredMessages / totalMessages) * 100) : 100;

    return NextResponse.json({
      success: true,
      wallet: {
        balance: wallet.wallet,
        smsCount: wallet.smsCount,
        isConnected: wallet.return,
      },
      stats: {
        accounts: accountCount,
        templates: templateCount,
        campaigns: campaignCount,
        messagesSent: totalMessages,
        deliveredMessages,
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
