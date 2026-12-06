import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SocialAdapterRegistry } from "@/lib/social/adapters";

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const duePosts = await prisma.socialPost.findMany({
      where: {
        workspaceId: auth.workspace.id,
        status: "SCHEDULED",
        scheduledAt: { lte: new Date() },
      },
      include: {
        targets: { include: { account: true } },
      },
      take: 25,
    });

    if (duePosts.length === 0) {
      return NextResponse.json({
        success: true,
        dispatchedCount: 0,
        message: "No scheduled posts currently due for release.",
      });
    }

    let publishedCount = 0;

    for (const post of duePosts) {
      let postSuccess = 0;
      let postFailed = 0;
      for (const target of post.targets) {
        const content = target.customContent || post.content;
        const media = target.customMediaUrls.length > 0 ? target.customMediaUrls : post.mediaUrls;

        const res = await SocialAdapterRegistry.publish({
          content,
          mediaUrls: media,
          account: {
            id: target.account.id,
            providerAccountId: target.account.providerAccountId,
            provider: target.account.provider as any,
            name: target.account.name,
            handle: target.account.handle,
            accessToken: target.account.accessToken,
            refreshToken: target.account.refreshToken,
          },
        });

        if (res.success) {
          postSuccess++;
          await prisma.socialPostTarget.update({
            where: { id: target.id },
            data: {
              status: "PUBLISHED",
              providerPostId: res.providerPostId,
              providerUrl: res.providerUrl,
              publishedAt: new Date(),
            },
          });
        } else {
          postFailed++;
          await prisma.socialPostTarget.update({
            where: { id: target.id },
            data: {
              status: "FAILED",
              errorMessage: res.error,
            },
          });
        }
      }

      const finalStatus =
        postFailed === 0 ? "PUBLISHED" : postSuccess > 0 ? "PARTIALLY_PUBLISHED" : "FAILED";
      await prisma.socialPost.update({
        where: { id: post.id },
        data: {
          status: finalStatus,
          publishedAt: postSuccess > 0 ? new Date() : null,
        },
      });
      if (postSuccess > 0) publishedCount++;
    }

    return NextResponse.json({
      success: true,
      dispatchedCount: publishedCount,
      message: `Successfully processed and published ${publishedCount} scheduled post(s).`,
    });
  } catch (error: any) {
    console.error("Dispatcher error:", error);
    return NextResponse.json({ error: error.message || "Dispatcher failed" }, { status: 500 });
  }
}
