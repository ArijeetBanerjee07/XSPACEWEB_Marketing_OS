import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptToken } from "@/lib/crypto";
import { MetaWhatsAppCloudService } from "@/lib/whatsapp/meta-cloud";

/**
 * Handles Meta WhatsApp Embedded Signup (FB.login Tech Provider flow).
 * Exchanges the authorization code for a business token, discovers the customer's
 * WABA & Phone Number ID, registers the phone number, subscribes webhooks, and
 * persists the workspace-scoped WhatsAppAccount.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { code, wabaId: clientWabaId, phoneNumberId: clientPhoneNumberId } = body;

    if (!code) {
      return NextResponse.json(
        { error: "Authorization code from Meta Embedded Signup is required." },
        { status: 400 }
      );
    }

    const tokenResult = await MetaWhatsAppCloudService.exchangeCodeForToken({ code });
    if (!tokenResult.success || !tokenResult.accessToken) {
      return NextResponse.json(
        { error: tokenResult.error || "Failed to exchange Meta Embedded Signup code." },
        { status: 400 }
      );
    }

    const accessToken = tokenResult.accessToken;
    const encryptedToken = encryptToken(accessToken);
    const workspaceId = auth.workspace.id;
    const connectedAccounts: any[] = [];

    // 1. If sessionInfoVersion 3 supplied wabaId + phoneNumberId directly
    if (clientWabaId && clientPhoneNumberId) {
      const verify = await MetaWhatsAppCloudService.verifyPhoneNumber({
        phoneNumberId: clientPhoneNumberId,
        wabaId: clientWabaId,
        accessToken,
      });

      await MetaWhatsAppCloudService.registerAndSubscribe({
        wabaId: clientWabaId,
        phoneNumberId: clientPhoneNumberId,
        accessToken,
      }).catch(() => {});

      const displayPhone =
        verify.phoneInfo?.display_phone_number || `+${clientPhoneNumberId}`;
      const senderName =
        verify.phoneInfo?.verified_name || verify.wabaInfo?.name || "WhatsApp Business";

      await prisma.whatsAppAccount.updateMany({
        where: { workspaceId },
        data: { isDefault: false },
      });

      const saved = await prisma.whatsAppAccount.upsert({
        where: {
          workspaceId_phoneNumber: {
            workspaceId,
            phoneNumber: displayPhone,
          },
        },
        update: {
          senderName,
          businessName: verify.wabaInfo?.name || senderName,
          provider: "META_CLOUD",
          wabaId: clientWabaId,
          phoneNumberId: clientPhoneNumberId,
          accessToken: encryptedToken,
          qualityRating: verify.phoneInfo?.quality_rating || "GREEN",
          connectionMethod: "EMBEDDED_SIGNUP",
          isDefault: true,
          status: "ACTIVE",
        },
        create: {
          workspaceId,
          phoneNumber: displayPhone,
          senderName,
          businessName: verify.wabaInfo?.name || senderName,
          provider: "META_CLOUD",
          wabaId: clientWabaId,
          phoneNumberId: clientPhoneNumberId,
          accessToken: encryptedToken,
          qualityRating: verify.phoneInfo?.quality_rating || "GREEN",
          connectionMethod: "EMBEDDED_SIGNUP",
          isDefault: true,
          status: "ACTIVE",
        },
      });
      connectedAccounts.push({ ...saved, accessToken: undefined });
    } else {
      // 2. Discover WABAs & phone numbers via debug_token / me/businesses
      const discovered = await MetaWhatsAppCloudService.discoverWhatsAppAssets(accessToken);
      if (discovered.wabas.length === 0) {
        return NextResponse.json(
          {
            error:
              "No WhatsApp Business Accounts were shared during Meta Embedded Signup. Please select a WABA and phone number in the popup.",
          },
          { status: 400 }
        );
      }

      await prisma.whatsAppAccount.updateMany({
        where: { workspaceId },
        data: { isDefault: false },
      });

      let first = true;
      for (const waba of discovered.wabas) {
        const phones = waba.phone_numbers || [];
        for (const ph of phones) {
          await MetaWhatsAppCloudService.registerAndSubscribe({
            wabaId: waba.id,
            phoneNumberId: ph.id,
            accessToken,
          }).catch(() => {});

          const displayPhone = ph.display_phone_number || `+${ph.id}`;
          const saved = await prisma.whatsAppAccount.upsert({
            where: {
              workspaceId_phoneNumber: {
                workspaceId,
                phoneNumber: displayPhone,
              },
            },
            update: {
              senderName: ph.verified_name || waba.name || "WhatsApp Business",
              businessName: waba.name || ph.verified_name || null,
              provider: "META_CLOUD",
              wabaId: waba.id,
              phoneNumberId: ph.id,
              accessToken: encryptedToken,
              qualityRating: ph.quality_rating || "GREEN",
              connectionMethod: "EMBEDDED_SIGNUP",
              isDefault: first,
              status: "ACTIVE",
            },
            create: {
              workspaceId,
              phoneNumber: displayPhone,
              senderName: ph.verified_name || waba.name || "WhatsApp Business",
              businessName: waba.name || ph.verified_name || null,
              provider: "META_CLOUD",
              wabaId: waba.id,
              phoneNumberId: ph.id,
              accessToken: encryptedToken,
              qualityRating: ph.quality_rating || "GREEN",
              connectionMethod: "EMBEDDED_SIGNUP",
              isDefault: first,
              status: "ACTIVE",
            },
          });
          first = false;
          connectedAccounts.push({ ...saved, accessToken: undefined });
        }
      }
    }

    if (connectedAccounts.length === 0) {
      return NextResponse.json(
        { error: "No WhatsApp phone numbers found in the authorized Meta Business portfolio." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      count: connectedAccounts.length,
      data: connectedAccounts,
    });
  } catch (error: any) {
    console.error("WhatsApp Embedded Signup error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to complete WhatsApp Embedded Signup" },
      { status: 500 }
    );
  }
}
