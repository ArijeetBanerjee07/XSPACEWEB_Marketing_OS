import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { cookies } from "next/headers";
import { getAuthContext } from "@/lib/auth";

export const SOCIAL_OAUTH_COOKIE = "nexareach_social_oauth";

function base64UrlEncode(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const auth = await getAuthContext();
  if (!auth) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const { provider } = await params;
  const normalized = provider.toLowerCase();
  const origin = new URL(req.url).origin;
  const state = crypto.randomBytes(24).toString("hex");
  const cookieStore = await cookies();

  if (normalized === "meta" || normalized === "facebook" || normalized === "instagram") {
    const appId = process.env.META_APP_ID;
    if (!appId) {
      return NextResponse.redirect(
        `${origin}/dashboard/social/accounts?error=${encodeURIComponent("META_APP_ID is not configured on the server.")}`
      );
    }

    const redirectUri =
      process.env.NEXT_PUBLIC_META_REDIRECT_URI ||
      `${origin}/api/dashboard/social/callback/meta`;

    cookieStore.set(
      SOCIAL_OAUTH_COOKIE,
      JSON.stringify({ state, workspaceId: auth.workspace.id, provider: "meta" }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 600,
      }
    );

    const url = new URL("https://www.facebook.com/v21.0/dialog/oauth");
    url.searchParams.set("client_id", appId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("state", state);
    url.searchParams.set("response_type", "code");
    url.searchParams.set(
      "scope",
      "pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish"
    );

    return NextResponse.redirect(url.toString());
  }

  if (normalized === "linkedin" || normalized === "twitter" || normalized === "x") {
    return NextResponse.redirect(
      `${origin}/dashboard/social/accounts?error=${encodeURIComponent(
        "LinkedIn and X (Twitter) integrations are coming soon and currently unavailable."
      )}`
    );
  }

  if (normalized === "linkedin") {
    const clientId = process.env.LINKEDIN_CLIENT_ID || process.env.linkdin_client_id;
    if (!clientId) {
      return NextResponse.redirect(
        `${origin}/dashboard/social/accounts?error=${encodeURIComponent("LinkedIn Client ID is not configured on the server.")}`
      );
    }

    const redirectUri = `${origin}/api/dashboard/social/callback/linkedin`;
    cookieStore.set(
      SOCIAL_OAUTH_COOKIE,
      JSON.stringify({ state, workspaceId: auth.workspace.id, provider: "linkedin" }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 600,
      }
    );

    const url = new URL("https://www.linkedin.com/oauth/v2/authorization");
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("state", state);
    url.searchParams.set("scope", "openid profile email w_member_social");

    return NextResponse.redirect(url.toString());
  }

  if (normalized === "twitter" || normalized === "x") {
    const clientId = process.env.TWITTER_CLIENT_ID;
    if (!clientId) {
      return NextResponse.redirect(
        `${origin}/dashboard/social/accounts?error=${encodeURIComponent("TWITTER_CLIENT_ID is not configured on the server.")}`
      );
    }

    const codeVerifier = base64UrlEncode(crypto.randomBytes(32));
    const codeChallenge = base64UrlEncode(
      crypto.createHash("sha256").update(codeVerifier).digest()
    );
    const redirectUri = `${origin}/api/dashboard/social/callback/twitter`;

    cookieStore.set(
      SOCIAL_OAUTH_COOKIE,
      JSON.stringify({
        state,
        workspaceId: auth.workspace.id,
        provider: "twitter",
        codeVerifier,
      }),
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 600,
      }
    );

    const url = new URL("https://twitter.com/i/oauth2/authorize");
    url.searchParams.set("response_type", "code");
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    url.searchParams.set("scope", "tweet.read tweet.write users.read offline.access");
    url.searchParams.set("state", state);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("code_challenge_method", "S256");

    return NextResponse.redirect(url.toString());
  }

  return NextResponse.redirect(
    `${origin}/dashboard/social/accounts?error=${encodeURIComponent(`Unsupported OAuth provider: ${provider}`)}`
  );
}
