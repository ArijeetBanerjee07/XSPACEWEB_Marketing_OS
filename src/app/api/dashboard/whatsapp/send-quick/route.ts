import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";
import { MetaWhatsAppCloudService, formatMetaRecipientPhone } from "@/lib/whatsapp/meta-cloud";

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { phone, message, templateId, accountId, variables = [], mode = "TEMPLATE" } = body;
    const workspaceId = auth.workspace.id;

    if (!phone || !String(phone).trim()) {
      return NextResponse.json({ error: "Recipient phone number is required." }, { status: 400 });
    }

    // Require workspace's own connected Meta WhatsApp Cloud API account
    const account = accountId
      ? await prisma.whatsAppAccount.findFirst({
          where: { id: accountId, workspaceId, status: "ACTIVE" },
        })
      : await prisma.whatsAppAccount.findFirst({
          where: { workspaceId, status: "ACTIVE" },
          orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
        });

    if (!account || !account.phoneNumberId || !account.accessToken) {
      return NextResponse.json(
        {
          error:
            "No active WhatsApp account connected in your workspace. Go to 'Connected Senders' to connect your Meta WhatsApp Business number first.",
        },
        { status: 400 }
      );
    }

    const accessToken = decryptToken(account.accessToken);
    if (!accessToken) {
      return NextResponse.json(
        { error: "Unable to decrypt your workspace WhatsApp access token. Please reconnect your account." },
        { status: 400 }
      );
    }

    // Check suppression / opt-out
    const normalizedE164 = `+${formatMetaRecipientPhone(String(phone))}`;
    const [suppressed, contact] = await Promise.all([
      prisma.suppressionEntry.findFirst({
        where: {
          workspaceId,
          status: "ACTIVE",
          channel: { in: ["WHATSAPP", "ALL"] },
          normalizedPhone: normalizedE164,
        },
      }),
      prisma.contact.findFirst({
        where: {
          workspaceId,
          OR: [{ phoneNormalized: normalizedE164 }, { phone: String(phone).trim() }],
        },
        select: { id: true, name: true, whatsappConsent: true },
      }),
    ]);

    if (suppressed || contact?.whatsappConsent === "OPTED_OUT") {
      return NextResponse.json(
        {
          error:
            "Blocked by Compliance Guard: This recipient has opted out of WhatsApp messages or is on your suppression list.",
        },
        { status: 400 }
      );
    }

    let template = null;
    if (templateId && mode !== "TEXT") {
      template = await prisma.whatsAppTemplate.findFirst({
        where: { id: templateId, workspaceId },
      });
      if (!template) {
        return NextResponse.json({ error: "Selected template not found." }, { status: 404 });
      }
      if (template.status !== "APPROVED") {
        return NextResponse.json(
          {
            error: `Template "${template.name}" is "${template.status}". Submit & sync it with Meta until APPROVED, or use the approved "hello_world" template / 24h Custom Text mode.`,
          },
          { status: 400 }
        );
      }
    }

    const dispatchRes = template
      ? await MetaWhatsAppCloudService.sendTemplateMessage({
          phoneNumberId: account.phoneNumberId,
          accessToken,
          to: String(phone),
          templateName: template.name,
          language: template.language,
          bodyParams: variables,
          headerType: template.headerType,
          headerMediaUrl: template.headerMediaUrl,
        })
      : await MetaWhatsAppCloudService.sendTextMessage({
          phoneNumberId: account.phoneNumberId,
          accessToken,
          to: String(phone),
          text: String(message || "").trim(),
        });

    // Record quick send in campaign/message log for full observability and webhook tracking
    const campaignLog = await prisma.whatsAppCampaign.create({
      data: {
        workspaceId,
        accountId: account.id,
        templateId: template?.id || null,
        name: template ? `Quick Send: ${template.name}` : "Quick Direct Message",
        mode: template ? "TEMPLATE" : "TEXT",
        bodyPreview: template ? template.body : String(message || "").trim(),
        status: dispatchRes.success ? "SENT" : "FAILED",
        totalRecipients: 1,
        sentCount: dispatchRes.success ? 1 : 0,
        failedCount: dispatchRes.success ? 0 : 1,
        sentAt: dispatchRes.success ? new Date() : null,
        messages: {
          create: {
            contactId: contact?.id || null,
            phone: String(phone).trim(),
            contactName: contact?.name || null,
            variables,
            status: dispatchRes.success ? "SENT" : "FAILED",
            providerMessageId: dispatchRes.providerMessageId || null,
            errorMessage: dispatchRes.error || null,
            sentAt: dispatchRes.success ? new Date() : null,
          },
        },
      },
    });

    if (!dispatchRes.success) {
      return NextResponse.json(
        {
          success: false,
          error: dispatchRes.error || "Meta Cloud API rejected message.",
          result: dispatchRes,
          campaignId: campaignLog.id,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      simulated: false,
      result: dispatchRes,
      campaignId: campaignLog.id,
      phone,
      senderPhone: account.phoneNumber,
      notice: `Live WhatsApp message sent via ${account.phoneNumber} (Meta Message ID: ${dispatchRes.providerMessageId})`,
    });
  } catch (error: any) {
    console.error("WhatsApp quick send error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to dispatch WhatsApp message" },
      { status: 500 }
    );
  }
}
