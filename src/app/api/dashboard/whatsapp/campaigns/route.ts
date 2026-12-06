import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";
import { MetaWhatsAppCloudService, formatMetaRecipientPhone } from "@/lib/whatsapp/meta-cloud";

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
        account: {
          select: {
            id: true,
            phoneNumber: true,
            senderName: true,
            provider: true,
            status: true,
          },
        },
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
      recipients = [], // string[] of phone numbers
      variables = [], // string[] of variable values
      customMessage,
      mode = "TEMPLATE", // TEMPLATE | TEXT
      sendNow = true,
      scheduledAt,
    } = body;

    const workspaceId = auth.workspace.id;

    if (!name || recipients.length === 0) {
      return NextResponse.json(
        { error: "Campaign name and at least one recipient phone number are required." },
        { status: 400 }
      );
    }

    // Strictly resolve the workspace's own connected WhatsApp Cloud API account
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
            "No active Meta WhatsApp Business account connected in this workspace. Connect your WhatsApp number first in the 'Connected Senders' tab.",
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

    let template = null;
    if (mode === "TEMPLATE" || templateId) {
      if (!templateId) {
        return NextResponse.json(
          { error: "Please select an approved Meta WhatsApp template for broadcast campaigns." },
          { status: 400 }
        );
      }
      template = await prisma.whatsAppTemplate.findFirst({
        where: { id: templateId, workspaceId },
      });
      if (!template) {
        return NextResponse.json({ error: "Selected template not found." }, { status: 404 });
      }
      if (template.status !== "APPROVED") {
        return NextResponse.json(
          {
            error: `Template "${template.name}" currently has status "${template.status}". Meta requires templates to be APPROVED before broadcasting.`,
          },
          { status: 400 }
        );
      }
    } else if (!customMessage?.trim()) {
      return NextResponse.json(
        { error: "Message text is required when broadcasting in TEXT mode." },
        { status: 400 }
      );
    }

    // Deduplicate recipient numbers
    const uniqueRecipients = Array.from(
      new Set(
        (recipients as string[])
          .map((r) => String(r).trim())
          .filter((r) => r.replace(/\D/g, "").length >= 10)
      )
    );

    if (uniqueRecipients.length === 0) {
      return NextResponse.json(
        { error: "No valid phone numbers found in recipient list." },
        { status: 400 }
      );
    }

    const initialStatus = sendNow ? "SENDING" : "SCHEDULED";

    const campaign = await prisma.whatsAppCampaign.create({
      data: {
        workspaceId,
        name,
        mode: template ? "TEMPLATE" : "TEXT",
        bodyPreview: template ? template.body : customMessage?.trim(),
        templateId: template?.id || null,
        accountId: account.id,
        status: initialStatus,
        totalRecipients: uniqueRecipients.length,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
      },
    });

    if (!sendNow) {
      return NextResponse.json({ success: true, data: campaign });
    }

    // Preload workspace suppression & opt-out status for compliance enforcement
    const normalizedPhones = uniqueRecipients.map((p) => `+${formatMetaRecipientPhone(p)}`);
    const [suppressedEntries, contacts] = await Promise.all([
      prisma.suppressionEntry.findMany({
        where: {
          workspaceId,
          status: "ACTIVE",
          channel: { in: ["WHATSAPP", "ALL"] },
          normalizedPhone: { in: normalizedPhones },
        },
      }),
      prisma.contact.findMany({
        where: {
          workspaceId,
          isArchived: false,
          OR: [
            { phoneNormalized: { in: normalizedPhones } },
            { phone: { in: uniqueRecipients } },
          ],
        },
        select: {
          id: true,
          name: true,
          phone: true,
          phoneNormalized: true,
          whatsappConsent: true,
        },
      }),
    ]);

    const suppressedPhoneSet = new Set(
      suppressedEntries.map((s) => s.normalizedPhone).filter(Boolean)
    );

    let sentCount = 0;
    let failedCount = 0;

    for (const rawPhone of uniqueRecipients) {
      const e164 = `+${formatMetaRecipientPhone(rawPhone)}`;
      const matchedContact = contacts.find(
        (c) => c.phoneNormalized === e164 || c.phone?.trim() === rawPhone
      );

      // Enforce Opt-out & Suppression check before send
      if (suppressedPhoneSet.has(e164) || matchedContact?.whatsappConsent === "OPTED_OUT") {
        failedCount++;
        await prisma.whatsAppMessage.create({
          data: {
            campaignId: campaign.id,
            contactId: matchedContact?.id || null,
            phone: rawPhone,
            contactName: matchedContact?.name || null,
            variables,
            status: "FAILED",
            errorMessage: "Skipped: Contact is opted out or on the workspace suppression list.",
          },
        });
        continue;
      }

      // Personalize {{1}} with contact name if left empty or explicitly set to {{name}}
      const resolvedVars = (variables as string[]).map((v) =>
        v === "{{name}}" ? matchedContact?.name || "Customer" : v
      );

      const dispatchRes = template
        ? await MetaWhatsAppCloudService.sendTemplateMessage({
            phoneNumberId: account.phoneNumberId,
            accessToken,
            to: rawPhone,
            templateName: template.name,
            language: template.language,
            bodyParams: resolvedVars,
            headerType: template.headerType,
            headerMediaUrl: template.headerMediaUrl,
          })
        : await MetaWhatsAppCloudService.sendTextMessage({
            phoneNumberId: account.phoneNumberId,
            accessToken,
            to: rawPhone,
            text: customMessage.trim(),
          });

      if (dispatchRes.success) {
        sentCount++;
        await prisma.whatsAppMessage.create({
          data: {
            campaignId: campaign.id,
            contactId: matchedContact?.id || null,
            phone: rawPhone,
            contactName: matchedContact?.name || null,
            variables: resolvedVars,
            status: "SENT",
            providerMessageId: dispatchRes.providerMessageId || null,
            sentAt: new Date(),
          },
        });
      } else {
        failedCount++;
        await prisma.whatsAppMessage.create({
          data: {
            campaignId: campaign.id,
            contactId: matchedContact?.id || null,
            phone: rawPhone,
            contactName: matchedContact?.name || null,
            variables: resolvedVars,
            status: "FAILED",
            errorMessage: dispatchRes.error || "Meta Cloud API delivery failed",
          },
        });
      }
    }

    const finalStatus =
      sentCount === 0 ? "FAILED" : failedCount > 0 ? "PARTIAL" : "SENT";

    const updated = await prisma.whatsAppCampaign.update({
      where: { id: campaign.id },
      data: {
        status: finalStatus,
        sentCount,
        failedCount,
        sentAt: sentCount > 0 ? new Date() : null,
      },
      include: {
        template: true,
        account: {
          select: {
            id: true,
            phoneNumber: true,
            senderName: true,
            provider: true,
          },
        },
        messages: true,
      },
    });

    return NextResponse.json({
      success: sentCount > 0,
      data: updated,
      error:
        sentCount === 0
          ? updated.messages[0]?.errorMessage || "All messages failed to dispatch."
          : undefined,
    });
  } catch (error: any) {
    console.error("Create WhatsApp campaign error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to launch WhatsApp campaign" },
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
