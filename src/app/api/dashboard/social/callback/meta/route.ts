import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptToken } from "@/lib/crypto";
import { SOCIAL_OAUTH_COOKIE } from "../../oauth/[provider]/route";

const META_GRAPH = "https://graph.facebook.com/v21.0";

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
        `${accountsUrl}?error=${encodeURIComponent("OAuth session expired. Please try connecting again.")}`
      );
    }

    const parsedCookie = JSON.parse(rawCookie) as {
      state: string;
      workspaceId: string;
      provider: string;
    };

    if (parsedCookie.state !== state || parsedCookie.workspaceId !== auth.workspace.id) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Invalid OAuth state or workspace mismatch.")}`
      );
    }

    if (!code) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Missing authorization code from Meta.")}`
      );
    }

    const appId = process.env.META_APP_ID;
    const appSecret = process.env.META_APP_SECRET;
    if (!appId || !appSecret) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Server META_APP_ID or META_APP_SECRET is missing.")}`
      );
    }

    const redirectUri =
      process.env.NEXT_PUBLIC_META_REDIRECT_URI ||
      `${origin}/api/dashboard/social/callback/meta`;

    // 1. Exchange code for short-lived user access token
    const tokenParams = new URLSearchParams({
      client_id: appId,
      client_secret: appSecret,
      redirect_uri: redirectUri,
      code,
    });
    const tokenRes = await fetch(`${META_GRAPH}/oauth/access_token?${tokenParams.toString()}`, {
      cache: "no-store",
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent(tokenData.error?.message || "Failed to exchange Meta OAuth code")}`
      );
    }

    // 2. Exchange for Long-Lived User Token (ensures Page Tokens are permanent)
    let userToken = tokenData.access_token as string;
    const llParams = new URLSearchParams({
      grant_type: "fb_exchange_token",
      client_id: appId,
      client_secret: appSecret,
      fb_exchange_token: userToken,
    });
    const llRes = await fetch(`${META_GRAPH}/oauth/access_token?${llParams.toString()}`, {
      cache: "no-store",
    });
    const llData = await llRes.json();
    if (llRes.ok && llData.access_token) {
      userToken = llData.access_token;
    }

    // 3. Fetch authorized Facebook Pages and linked Instagram Business Accounts
    const pagesRes = await fetch(
      `${META_GRAPH}/me/accounts?fields=id,name,username,access_token,picture{url},instagram_business_account{id,username,name,profile_picture_url}&access_token=${encodeURIComponent(userToken)}`,
      { cache: "no-store" }
    );
    const pagesData = await pagesRes.json();

    if (!pagesRes.ok) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent(pagesData.error?.message || "Failed to retrieve Facebook Pages")}`
      );
    }

    const pages = Array.isArray(pagesData.data) ? pagesData.data : [];
    if (pages.length === 0) {
      return NextResponse.redirect(
        `${accountsUrl}?error=${encodeURIComponent("Meta login succeeded, but no Facebook Pages were selected or found on this account. Create or select a Facebook Page (and link your Instagram Business account to it) to publish.")}`
      );
    }

    let connectedCount = 0;

    for (const page of pages) {
      if (!page.id || !page.access_token) continue;
      const encryptedPageToken = encryptToken(page.access_token);

      // Save Facebook Page
      await prisma.socialAccount.upsert({
        where: {
          workspaceId_provider_providerAccountId: {
            workspaceId: auth.workspace.id,
            provider: "FACEBOOK",
            providerAccountId: String(page.id),
          },
        },
        update: {
          name: page.name || "Facebook Page",
          handle: page.username ? `@${page.username}` : `fb_${page.id}`,
          avatarUrl: page.picture?.data?.url || null,
          accessToken: encryptedPageToken,
          status: "ACTIVE",
          settings: {
            authType: "META_OAUTH",
            pageId: page.id,
          },
        },
        create: {
          workspaceId: auth.workspace.id,
          provider: "FACEBOOK",
          providerAccountId: String(page.id),
          name: page.name || "Facebook Page",
          handle: page.username ? `@${page.username}` : `fb_${page.id}`,
          avatarUrl: page.picture?.data?.url || null,
          accessToken: encryptedPageToken,
          status: "ACTIVE",
          settings: {
            authType: "META_OAUTH",
            pageId: page.id,
          },
        },
      });
      connectedCount++;

      // Save linked Instagram Business Account if present
      const ig = page.instagram_business_account;
      if (ig?.id) {
        await prisma.socialAccount.upsert({
          where: {
            workspaceId_provider_providerAccountId: {
              workspaceId: auth.workspace.id,
              provider: "INSTAGRAM",
              providerAccountId: String(ig.id),
            },
          },
          update: {
            name: ig.name || ig.username || `${page.name} Instagram`,
            handle: ig.username ? `@${ig.username}` : `ig_${ig.id}`,
            avatarUrl: ig.profile_picture_url || page.picture?.data?.url || null,
            accessToken: encryptedPageToken,
            status: "ACTIVE",
            settings: {
              authType: "META_OAUTH",
              linkedPageId: page.id,
              igUserId: ig.id,
            },
          },
          create: {
            workspaceId: auth.workspace.id,
            provider: "INSTAGRAM",
            providerAccountId: String(ig.id),
            name: ig.name || ig.username || `${page.name} Instagram`,
            handle: ig.username ? `@${ig.username}` : `ig_${ig.id}`,
            avatarUrl: ig.profile_picture_url || page.picture?.data?.url || null,
            accessToken: encryptedPageToken,
            status: "ACTIVE",
            settings: {
              authType: "META_OAUTH",
              linkedPageId: page.id,
              igUserId: ig.id,
            },
          },
        });
        connectedCount++;
      }
    }

    return NextResponse.redirect(
      `${accountsUrl}?connected=meta&count=${connectedCount}`
    );
  } catch (error: any) {
    console.error("Meta Social OAuth callback error:", error);
    return NextResponse.redirect(
      `${accountsUrl}?error=${encodeURIComponent(error.message || "Meta OAuth callback failed")}`
    );
  }
}
