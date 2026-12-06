import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accounts = await prisma.socialAccount.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { postTargets: true },
        },
      },
    });

    const sanitized = accounts.map((acc) => ({
      id: acc.id,
      workspaceId: acc.workspaceId,
      provider: acc.provider,
      providerAccountId: acc.providerAccountId,
      name: acc.name,
      handle: acc.handle,
      avatarUrl: acc.avatarUrl,
      hasOAuthToken: Boolean(acc.accessToken),
      tokenExpiresAt: acc.tokenExpiresAt,
      status: acc.status,
      settings: acc.settings,
      createdAt: acc.createdAt,
      updatedAt: acc.updatedAt,
      _count: acc._count,
    }));

    return NextResponse.json({
      data: sanitized,
      oauthConfigured: {
        meta: Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET),
        linkedin: Boolean(
          (process.env.LINKEDIN_CLIENT_ID || process.env.linkdin_client_id) &&
            (process.env.LINKEDIN_CLIENT_SECRET || process.env.linkdin_client_secret)
        ),
        twitter: Boolean(process.env.TWITTER_CLIENT_ID && process.env.TWITTER_CLIENT_SECRET),
      },
    });
  } catch (error: any) {
    console.error("Failed to fetch social accounts:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch accounts" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
    }

    await prisma.socialAccount.deleteMany({
      where: {
        id,
        workspaceId: auth.workspace.id,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to delete account:", error);
    return NextResponse.json(
      { error: error.message || "Failed to disconnect account" },
      { status: 500 }
    );
  }
}
