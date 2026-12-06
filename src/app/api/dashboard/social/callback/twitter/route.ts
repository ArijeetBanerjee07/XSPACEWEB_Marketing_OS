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
        `${accountsUrl}?error=${encodeURIComponent("X (Twitter) OAuth session expired.")}`
      );
    }

    const parsed = JSON.parse(rawCookie) as {
      state: string;
      workspaceId: string;
      codeVerifier?: string;
    };
    if (
      parsed.state !== state ||
      parsed.workspaceId !== auth.workspace.id ||
      !code ||
      !parsed.codeVerifier
    ) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Invalid X OAuth callback state.")}`
      );
    }

    const clientId = process.env.TWITTER_CLIENT_ID;
    const clientSecret = process.env.TWITTER_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Twitter OAuth credentials are missing on server.")}`
      );
    }

    const redirectUri = `${origin}/api/dashboard/social/callback/twitter`;
    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

    const tokenRes = await fetch("https://api.twitter.com/2/oauth2/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${basicAuth}`,
      },
      body: new URLSearchParams({
        code,
        grant_type: "authorization_code",
        client_id: clientId,
        redirect_uri: redirectUri,
        code_verifier: parsed.codeVerifier,
      }).toString(),
      cache: "no-store",
    });

    const tokenJson = await tokenRes.json();
    if (!tokenRes.ok || !tokenJson.access_token) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent(tokenJson.error_description || "X token exchange failed")}`
      );
    }

    const meRes = await fetch(
      "https://api.twitter.com/2/users/me?user.fields=profile_image_url,username,name",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
        cache: "no-store",
      }
    );
    const meJson = await meRes.json();
    const user = meJson?.data;
    if (!meRes.ok || !user?.id) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Failed to fetch X user profile")}`
      );
    }

    const expiresAt = tokenJson.expires_in
      ? new Date(Date.now() + Number(tokenJson.expires_in) * 1000)
      : null;

    await prisma.socialAccount.upsert({
      where: {
        workspaceId_provider_providerAccountId: {
          workspaceId: auth.workspace.id,
          provider: "TWITTER",
          providerAccountId: String(user.id),
        },
      },
      update: {
        name: user.name || user.username,
        handle: user.username ? `@${user.username}` : null,
        avatarUrl: user.profile_image_url || null,
        accessToken: encryptToken(tokenJson.access_token),
        refreshToken: encryptToken(tokenJson.refresh_token),
        tokenExpiresAt: expiresAt,
        status: "ACTIVE",
        settings: { authType: "TWITTER_OAUTH2" },
      },
      create: {
        workspaceId: auth.workspace.id,
        provider: "TWITTER",
        providerAccountId: String(user.id),
        name: user.name || user.username,
        handle: user.username ? `@${user.username}` : null,
        avatarUrl: user.profile_image_url || null,
        accessToken: encryptToken(tokenJson.access_token),
        refreshToken: encryptToken(tokenJson.refresh_token),
        tokenExpiresAt: expiresAt,
        status: "ACTIVE",
        settings: { authType: "TWITTER_OAUTH2" },
      },
    });

    return NextResponse.redirect(`${accountsUrl}?connected=twitter&count=1`);
  } catch (error: any) {
    console.error("X OAuth callback error:", error);
    return NextResponse.redirect(
      `${accountsUrl}?error=${encodeURIComponent(error.message || "X OAuth failed")}`
    );
  }
}
