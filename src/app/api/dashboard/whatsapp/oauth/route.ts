import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getAuthContext } from "@/lib/auth";

export const WA_OAUTH_STATE_COOKIE = "nexareach_wa_oauth_state";

/**
 * Initiates Server-Side Meta OAuth flow for WhatsApp Business Account onboarding.
 * Works on both http://localhost and HTTPS production domains.
 */
export async function GET(req: NextRequest) {
  const auth = await getAuthContext();
  if (!auth) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const appId = process.env.META_APP_ID;
  if (!appId) {
    return NextResponse.redirect(
      new URL("/dashboard/whatsapp?tab=senders&error=META_APP_ID_not_configured", req.url)
    );
  }

  const origin = new URL(req.url).origin;
  const redirectUri = `${origin}/api/dashboard/whatsapp/callback`;
  const state = crypto.randomBytes(24).toString("hex");

  const cookieStore = await cookies();
  cookieStore.set(WA_OAUTH_STATE_COOKIE, `${state}:${auth.workspace.id}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });

  const authUrl = new URL("https://www.facebook.com/v21.0/dialog/oauth");
  authUrl.searchParams.set("client_id", appId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set(
    "scope",
    "whatsapp_business_management,whatsapp_business_messaging,business_management"
  );
  authUrl.searchParams.set("response_type", "code");

  // If Embedded Signup Configuration ID is provided, include it
  if (process.env.NEXT_PUBLIC_WHATSAPP_EMBEDDED_CONFIG_ID) {
    authUrl.searchParams.set("config_id", process.env.NEXT_PUBLIC_WHATSAPP_EMBEDDED_CONFIG_ID);
  }

  return NextResponse.redirect(authUrl.toString());
}
