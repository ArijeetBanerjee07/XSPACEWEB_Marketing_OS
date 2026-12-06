import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

/**
 * GET: Meta WhatsApp Cloud API Webhook Verification Challenge
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || "xspaceweb_wa_verify_2026";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({ error: "Webhook verification failed" }, { status: 403 });
}

function verifySignature(rawBody: string, signatureHeader: string | null): boolean {
  const appSecret = process.env.META_APP_SECRET;
  if (!appSecret || !signatureHeader) return true; // Skip only if signature header absent in local test
  const expected =
    "sha256=" + crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(signatureHeader), Buffer.from(expected));
  } catch {
    return false;
  }
}

/**
 * POST: Meta WhatsApp Cloud API Event Ingestion
 * Handles delivery/read/failed statuses, inbound STOP opt-outs, and template status updates.
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const sig = req.headers.get("x-hub-signature-256");

    if (sig && !verifySignature(rawBody, sig)) {
      return NextResponse.json({ error: "Invalid Meta webhook signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const entries = Array.isArray(payload?.entry) ? payload.entry : [];

    for (const entry of entries) {
      const wabaId = entry.id as string | undefined;
      const changes = Array.isArray(entry.changes) ? entry.changes : [];

      for (const change of changes) {
        const field = change.field;
        const value = change.value || {};

        // 1. Template Approval / Rejection Updates
        if (field === "message_template_status_update" && wabaId) {
          const templateName = value.message_template_name;
          const eventStatus = value.event; // APPROVED, REJECTED, PAUSED, DISABLED
          const reason = value.reason || null;

          if (templateName && eventStatus) {
            const accounts = await prisma.whatsAppAccount.findMany({
              where: { wabaId },
              select: { workspaceId: true },
            });
            for (const acc of accounts) {
              await prisma.whatsAppTemplate.updateMany({
                where: { workspaceId: acc.workspaceId, name: templateName },
                data: {
                  status: String(eventStatus).toUpperCase(),
                  rejectionReason: reason,
                },
              });
            }
          }
          continue;
        }

        // 2. Message Delivery / Read / Failure Statuses
        if (field === "messages" && Array.isArray(value.statuses)) {
          for (const st of value.statuses) {
            const wamid = st.id;
            const statusStr = String(st.status || "").toUpperCase(); // SENT, DELIVERED, READ, FAILED
            if (!wamid) continue;

            const msg = await prisma.whatsAppMessage.findFirst({
              where: { providerMessageId: wamid },
              include: { campaign: true },
            });
            if (!msg) continue;

            const prevStatus = msg.status;
            const updateData: any = { status: statusStr };
            if (statusStr === "DELIVERED" && !msg.deliveredAt) {
              updateData.deliveredAt = new Date();
            } else if (statusStr === "READ") {
              if (!msg.deliveredAt) updateData.deliveredAt = new Date();
              updateData.readAt = new Date();
            } else if (statusStr === "FAILED") {
              updateData.errorMessage =
                st.errors?.[0]?.title || st.errors?.[0]?.message || "Delivery failed on Meta";
            }

            await prisma.whatsAppMessage.update({
              where: { id: msg.id },
              data: updateData,
            });

            // Increment campaign counters safely when transitioning
            if (statusStr === "DELIVERED" && prevStatus === "SENT") {
              await prisma.whatsAppCampaign.update({
                where: { id: msg.campaignId },
                data: { deliveredCount: { increment: 1 } },
              });
            } else if (statusStr === "READ" && prevStatus !== "READ") {
              const incData: any = { readCount: { increment: 1 } };
              if (prevStatus === "SENT") {
                incData.deliveredCount = { increment: 1 };
              }
              await prisma.whatsAppCampaign.update({
                where: { id: msg.campaignId },
                data: incData,
              });
            } else if (statusStr === "FAILED" && prevStatus !== "FAILED") {
              await prisma.whatsAppCampaign.update({
                where: { id: msg.campaignId },
                data: { failedCount: { increment: 1 } },
              });
            }
          }
        }

        // 3. Inbound Customer Messages & Automatic STOP Opt-Out Handling
        if (field === "messages" && Array.isArray(value.messages)) {
          const phoneNumberId = value.metadata?.phone_number_id;
          const matchingAccounts = phoneNumberId
            ? await prisma.whatsAppAccount.findMany({
                where: { phoneNumberId },
                select: { workspaceId: true },
              })
            : [];

          for (const inbound of value.messages) {
            const fromDigits = String(inbound.from || "").replace(/\D/g, "");
            const e164 = fromDigits ? `+${fromDigits}` : null;
            const textBody = String(inbound.text?.body || "").trim().toUpperCase();

            if (e164 && ["STOP", "UNSUBSCRIBE", "OPTOUT", "OPT OUT"].includes(textBody)) {
              for (const acc of matchingAccounts) {
                const contacts = await prisma.contact.findMany({
                  where: {
                    workspaceId: acc.workspaceId,
                    OR: [{ phoneNormalized: e164 }, { phone: e164 }],
                  },
                });
                for (const c of contacts) {
                  await prisma.contact.update({
                    where: { id: c.id },
                    data: {
                      whatsappConsent: "OPTED_OUT",
                      whatsappConsentSource: "KEYWORD_STOP",
                      whatsappOptOutTimestamp: new Date(),
                    },
                  });
                  await prisma.contactConsentAuditLog.create({
                    data: {
                      workspaceId: acc.workspaceId,
                      contactId: c.id,
                      channel: "WHATSAPP",
                      previousStatus: c.whatsappConsent,
                      newStatus: "OPTED_OUT",
                      source: "KEYWORD_STOP",
                      notes: `Inbound WhatsApp opt-out keyword "${textBody}"`,
                    },
                  });
                  await prisma.suppressionEntry.upsert({
                    where: {
                      workspaceId_normalizedEmail: {
                        workspaceId: acc.workspaceId,
                        normalizedEmail: c.normalizedEmail,
                      },
                    },
                    update: {
                      status: "ACTIVE",
                      channel: "WHATSAPP",
                      normalizedPhone: e164,
                      reason: "UNSUBSCRIBE",
                      source: "UNSUBSCRIBE",
                    },
                    create: {
                      workspaceId: acc.workspaceId,
                      email: c.email,
                      normalizedEmail: c.normalizedEmail,
                      phone: e164,
                      normalizedPhone: e164,
                      channel: "WHATSAPP",
                      reason: "UNSUBSCRIBE",
                      source: "UNSUBSCRIBE",
                      notes: "Automated WhatsApp STOP keyword opt-out",
                    },
                  });
                }
              }
            }
          }
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error: any) {
    console.error("WhatsApp webhook error:", error);
    return NextResponse.json({ received: true }, { status: 200 });
  }
}
