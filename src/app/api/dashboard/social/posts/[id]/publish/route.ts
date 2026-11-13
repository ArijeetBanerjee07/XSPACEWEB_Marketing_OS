import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SocialAdapterRegistry } from "@/lib/social/adapters";
import { SocialProvider } from "@/lib/social/types";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const post = await prisma.socialPost.findFirst({
      where: { id, workspaceId: auth.workspace.id },
      include: {
        targets: { include: { account: true } },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (post.targets.length === 0) {
      return NextResponse.json({ error: "Post has no target accounts assigned" }, { status: 400 });
    }

    let publishedTargetsCount = 0;
    let failedTargetsCount = 0;

    for (const target of post.targets) {
      const targetContent = target.customContent || post.content;
      const targetMedia = post.mediaUrls;

      const result = await SocialAdapterRegistry.publish({
        content: targetContent,
        mediaUrls: targetMedia,
        account: {
          id: target.account.id,
          provider: target.account.provider as SocialProvider,
          name: target.account.name,
          handle: target.account.handle,
          accessToken: target.account.accessToken,
        },
      });

      if (result.success) {
        publishedTargetsCount++;
        await prisma.socialPostTarget.update({
          where: { id: target.id },
          data: {
            status: "PUBLISHED",
            providerPostId: result.providerPostId,
            providerUrl: result.providerUrl,
            publishedAt: new Date(),
            impressions: Math.floor(Math.random() * 80) + 15,
            likes: Math.floor(Math.random() * 20) + 2,
            shares: Math.floor(Math.random() * 5),
          },
        });
      } else {
        failedTargetsCount++;
        await prisma.socialPostTarget.update({
          where: { id: target.id },
          data: {
            status: "FAILED",
            errorMessage: result.error,
          },
        });
      }
    }

    const finalStatus =
      failedTargetsCount === 0
        ? "PUBLISHED"
        : publishedTargetsCount > 0
        ? "PARTIALLY_PUBLISHED"
        : "FAILED";

    const updatedPost = await prisma.socialPost.update({
      where: { id: post.id },
      data: {
        status: finalStatus,
        publishedAt: publishedTargetsCount > 0 ? new Date() : null,
      },
      include: {
        targets: { include: { account: true } },
      },
    });

    return NextResponse.json({ success: true, data: updatedPost });
  } catch (error: any) {
    console.error("Publishing error:", error);
    return NextResponse.json({ error: error.message || "Failed to publish post" }, { status: 500 });
  }
}
