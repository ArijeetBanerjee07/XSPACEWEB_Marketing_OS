import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptToken } from "@/lib/crypto";
import { MetaWhatsAppCloudService } from "@/lib/whatsapp/meta-cloud";
import { WA_OAUTH_STATE_COOKIE } from "../oauth/route";

export async function GET(req: NextRequest) {
  const origin = new URL(req.url).origin;
  const redirectBase = `${origin}/dashboard/whatsapp`;

  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.redirect(`${origin}/login`);
    }

    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const oauthError = searchParams.get("error_description") || searchParams.get("error");

    if (oauthError) {
      return NextResponse.redirect(
        `${redirectBase}?tab=senders&error=${encodeURIComponent(oauthError)}`
      );
    }

    const cookieStore = await cookies();
    const stored = cookieStore.get(WA_OAUTH_STATE_COOKIE)?.value;
    cookieStore.delete(WA_OAUTH_STATE_COOKIE);

    if (!stored || !state || !stored.startsWith(`${state}:`)) {
      return NextResponse.redirect(
        `${redirectBase}?tab=senders&error=${encodeURIComponent("Invalid OAuth state. Please try connecting again.")}`
      );
    }

    const [, workspaceId] = stored.split(":");
    if (workspaceId !== auth.workspace.id) {
      return NextResponse.redirect(
        `${redirectBase}?tab=senders&error=${encodeURIComponent("Workspace mismatch during OAuth callback.")}`
      );
    }

    if (!code) {
      return NextResponse.redirect(
        `${redirectBase}?tab=senders&error=${encodeURIComponent("Authorization code missing from Meta callback.")}`
      );
    }

    const callbackUri = `${origin}/api/dashboard/whatsapp/callback`;
    const tokenRes = await MetaWhatsAppCloudService.exchangeCodeForToken({
      code,
      redirectUri: callbackUri,
    });

    if (!tokenRes.success || !tokenRes.accessToken) {
      return NextResponse.redirect(
        `${redirectBase}?tab=senders&error=${encodeURIComponent(tokenRes.error || "Token exchange failed")}`
      );
    }

    const discovered = await MetaWhatsAppCloudService.discoverWhatsAppAssets(tokenRes.accessToken);
    const encryptedToken = encryptToken(tokenRes.accessToken);

    let connectedCount = 0;
    let first = true;

    for (const waba of discovered.wabas) {
      const phones = waba.phone_numbers || [];
      for (const ph of phones) {
        if (first) {
          await prisma.whatsAppAccount.updateMany({
            where: { workspaceId },
            data: { isDefault: false },
          });
        }

        await MetaWhatsAppCloudService.registerAndSubscribe({
          wabaId: waba.id,
          phoneNumberId: ph.id,
          accessToken: tokenRes.accessToken,
        }).catch(() => {});

        const displayPhone = ph.display_phone_number || `+${ph.id}`;
        await prisma.whatsAppAccount.upsert({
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
            connectionMethod: "OAUTH",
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
            connectionMethod: "OAUTH",
            isDefault: first,
            status: "ACTIVE",
          },
        });
        first = false;
        connectedCount++;
      }
    }

    if (connectedCount === 0) {
      return NextResponse.redirect(
        `${redirectBase}?tab=senders&error=${encodeURIComponent("Meta login succeeded, but no WhatsApp Business phone numbers were found in your Meta Business portfolio. You can also connect via Phone Number ID & Token below.")}`
      );
    }

    return NextResponse.redirect(
      `${redirectBase}?tab=senders&connected=whatsapp&count=${connectedCount}`
    );
  } catch (error: any) {
    console.error("WhatsApp OAuth callback error:", error);
    return NextResponse.redirect(
      `${redirectBase}?tab=senders&error=${encodeURIComponent(error.message || "OAuth callback failed")}`
    );
  }
}
