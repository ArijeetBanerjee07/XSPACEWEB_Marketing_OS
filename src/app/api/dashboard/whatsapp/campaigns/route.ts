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

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "ALL";
    const workspaceId = auth.workspace.id;

    const where: any = { workspaceId };
    if (status !== "ALL") {
      where.status = status;
    }

    const campaigns = await prisma.whatsAppCampaign.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        account: true,
        template: true,
        _count: {
          select: { messages: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: campaigns });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch WhatsApp campaigns" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      name,
      templateId,
      accountId,
      recipients = [], // array of phone numbers or strings
      variables = [], // array of variable values e.g. ["John", "20% OFF"]
      sendNow = true,
      scheduledAt,
    } = body;

    const workspaceId = auth.workspace.id;

    if (!name || recipients.length === 0) {
      return NextResponse.json(
        { error: "Campaign name and at least one recipient number are required" },
        { status: 400 }
      );
    }

    // Lookup template if supplied
    let template = null;
    if (templateId) {
      template = await prisma.whatsAppTemplate.findFirst({
        where: { id: templateId, workspaceId },
      });
    }

    const initialStatus = sendNow ? "SENDING" : "SCHEDULED";

    // 1. Create campaign record
    const campaign = await prisma.whatsAppCampaign.create({
      data: {
        workspaceId,
        name,
        templateId: template?.id || null,
        accountId: accountId || null,
        status: initialStatus,
        totalRecipients: recipients.length,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      },
    });

    // 2. If immediate dispatch requested
    if (sendNow) {
      const numbersString = recipients.join(",");
      const variableString = variables.join("|");

      const dispatchResult = await Fast2SMSService.sendWhatsApp({
        numbers: numbersString,
        message_id: template?.fast2smsId || null,
        variables_values: variableString || null,
      });

      let sentCount = 0;
      let deliveredCount = 0;
      let failedCount = 0;

      // Create message records
      for (const phone of recipients) {
        const isSuccess = dispatchResult.success;
        if (isSuccess) {
          sentCount++;
          deliveredCount++;
        } else {
          failedCount++;
        }

        await prisma.whatsAppMessage.create({
          data: {
            campaignId: campaign.id,
            phone: phone.trim(),
            variables,
            status: isSuccess ? "DELIVERED" : "FAILED",
            providerMessageId: dispatchResult.messageId || dispatchResult.requestId,
            errorMessage: dispatchResult.error || null,
            sentAt: new Date(),
          },
        });
      }

      const finalStatus =
        failedCount === 0 ? "SENT" : sentCount > 0 ? "SENT" : "FAILED";

      const updated = await prisma.whatsAppCampaign.update({
        where: { id: campaign.id },
        data: {
          status: finalStatus,
          sentCount,
          deliveredCount,
          failedCount,
          sentAt: new Date(),
        },
        include: {
          template: true,
          account: true,
        },
      });

      return NextResponse.json({
        success: true,
        data: updated,
        dispatchResult,
      });
    }

    return NextResponse.json({ success: true, data: campaign });
  } catch (error: any) {
    console.error("Create WhatsApp campaign error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create WhatsApp campaign" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Campaign ID is required" }, { status: 400 });
    }

    await prisma.whatsAppCampaign.deleteMany({
      where: { id, workspaceId: auth.workspace.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete WhatsApp campaign" },
      { status: 500 }
    );
  }
}
