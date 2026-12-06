import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptToken } from "@/lib/crypto";
import { SOCIAL_OAUTH_COOKIE } from "../../oauth/[provider]/route";

export async function GET(req: NextRequest) {
  const origin = new URL(req.url).origin;
  const accountsUrl = `${origin}/dashboard/social/accounts`;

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
      return NextResponse.redirect(`${accountsUrl}?error=${encodeURIComponent(oauthError)}`);
    }

    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(SOCIAL_OAUTH_COOKIE)?.value;
    cookieStore.delete(SOCIAL_OAUTH_COOKIE);

    if (!rawCookie || !state) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("LinkedIn OAuth session expired.")}`
      );
    }

    const parsed = JSON.parse(rawCookie) as { state: string; workspaceId: string };
    if (parsed.state !== state || parsed.workspaceId !== auth.workspace.id || !code) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Invalid LinkedIn OAuth callback state.")}`
      );
    }

    const clientId = process.env.LINKEDIN_CLIENT_ID || process.env.linkdin_client_id;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET || process.env.linkdin_client_secret;
    if (!clientId || !clientSecret) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("LinkedIn OAuth credentials are missing on server.")}`
      );
    }

    const redirectUri = `${origin}/api/dashboard/social/callback/linkedin`;
    const tokenRes = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
      cache: "no-store",
    });

    const tokenJson = await tokenRes.json();
    if (!tokenRes.ok || !tokenJson.access_token) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent(tokenJson.error_description || "LinkedIn token exchange failed")}`
      );
    }

    const profileRes = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      cache: "no-store",
    });
    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.sub) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Failed to fetch LinkedIn user profile")}`
      );
    }

    const expiresAt = tokenJson.expires_in
      ? new Date(Date.now() + Number(tokenJson.expires_in) * 1000)
      : null;

    await prisma.socialAccount.upsert({
      where: {
        workspaceId_provider_providerAccountId: {
          workspaceId: auth.workspace.id,
          provider: "LINKEDIN",
          providerAccountId: String(profile.sub),
        },
      },
      update: {
        name: profile.name || "LinkedIn Profile",
        handle: profile.email || profile.given_name || null,
        avatarUrl: profile.picture || null,
        accessToken: encryptToken(tokenJson.access_token),
        tokenExpiresAt: expiresAt,
        status: "ACTIVE",
        settings: { authType: "LINKEDIN_OAUTH" },
      },
      create: {
        workspaceId: auth.workspace.id,
        provider: "LINKEDIN",
        providerAccountId: String(profile.sub),
        name: profile.name || "LinkedIn Profile",
        handle: profile.email || profile.given_name || null,
        avatarUrl: profile.picture || null,
        accessToken: encryptToken(tokenJson.access_token),
        tokenExpiresAt: expiresAt,
        status: "ACTIVE",
        settings: { authType: "LINKEDIN_OAUTH" },
      },
    });

    return NextResponse.redirect(`${accountsUrl}?connected=linkedin&count=1`);
  } catch (error: any) {
    console.error("LinkedIn OAuth callback error:", error);
    return NextResponse.redirect(
      `${accountsUrl}?error=${encodeURIComponent(error.message || "LinkedIn OAuth failed")}`
    );
  }
}
