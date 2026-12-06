import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SocialAdapterRegistry } from "@/lib/social/adapters";
import { SocialProvider } from "@/lib/social/types";

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "ALL";
    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const workspaceId = auth.workspace.id;

    const where: any = { workspaceId };

    if (status !== "ALL") {
      if (status === "APPROVALS") {
        where.status = "PENDING_APPROVAL";
      } else if (status === "DRAFTS") {
        where.status = "DRAFT";
      } else if (status === "SCHEDULED") {
        where.status = "SCHEDULED";
      } else if (status === "PUBLISHED") {
        where.status = { in: ["PUBLISHED", "PARTIALLY_PUBLISHED"] };
      } else {
        where.status = status;
      }
    }

    if (search.trim()) {
      where.OR = [
        { content: { contains: search, mode: "insensitive" } },
        { title: { contains: search, mode: "insensitive" } },
      ];
    }

    const [posts, total, draftCount, scheduledCount, inReviewCount, publishedCount, failedCount] =
      await Promise.all([
        prisma.socialPost.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * limit,
          take: limit,
          include: {
            user: { select: { id: true, name: true, email: true } },
            targets: {
              include: {
                account: true,
              },
            },
          },
        }),
        prisma.socialPost.count({ where }),
        prisma.socialPost.count({ where: { workspaceId, status: "DRAFT" } }),
        prisma.socialPost.count({ where: { workspaceId, status: "SCHEDULED" } }),
        prisma.socialPost.count({ where: { workspaceId, status: "PENDING_APPROVAL" } }),
        prisma.socialPost.count({
          where: { workspaceId, status: { in: ["PUBLISHED", "PARTIALLY_PUBLISHED"] } },
        }),
        prisma.socialPost.count({ where: { workspaceId, status: "FAILED" } }),
      ]);

    return NextResponse.json({
      data: posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
      kpis: {
        totalPosts: draftCount + scheduledCount + inReviewCount + publishedCount + failedCount,
        drafts: draftCount,
        scheduled: scheduledCount,
        inReview: inReviewCount,
        published: publishedCount,
        failed: failedCount,
      },
    });
  } catch (error: any) {
    console.error("Failed to list social posts:", error);
    return NextResponse.json({ error: error.message || "Failed to list posts" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      content,
      mediaUrls = [],
      targetAccountIds = [],
      customTargetContent = {}, // map of accountId -> custom caption
      status = "DRAFT", // DRAFT, PENDING_APPROVAL, SCHEDULED, PUBLISHED
      scheduledAt,
      publishNow = false,
    } = body;

    if (!content && mediaUrls.length === 0) {
      return NextResponse.json({ error: "Post must have content or media" }, { status: 400 });
    }

    if (!targetAccountIds || targetAccountIds.length === 0) {
      return NextResponse.json({ error: "Please select at least one social target account" }, { status: 400 });
    }

    // Verify accounts belong to workspace
    const accounts = await prisma.socialAccount.findMany({
      where: {
        id: { in: targetAccountIds },
        workspaceId: auth.workspace.id,
      },
    });

    if (accounts.length === 0) {
      return NextResponse.json({ error: "No valid target accounts found" }, { status: 400 });
    }

    // Determine initial status
    let initialStatus = status;
    if (publishNow) {
      initialStatus = "PUBLISHING";
    } else if (scheduledAt && status === "SCHEDULED") {
      initialStatus = "SCHEDULED";
    }

    // Create post record
    const post = await prisma.socialPost.create({
      data: {
        workspaceId: auth.workspace.id,
        userId: auth.user.id,
        title: title || null,
        content,
        mediaUrls,
        status: initialStatus,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        requiresApproval: status === "PENDING_APPROVAL",
        targets: {
          create: accounts.map((acc) => ({
            accountId: acc.id,
            customContent: customTargetContent[acc.id] || null,
            status: publishNow ? "PENDING" : "PENDING",
          })),
        },
      },
      include: {
        targets: {
          include: { account: true },
        },
      },
    });

    // If publishing immediately, execute adapter dispatch
    if (publishNow) {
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
            providerAccountId: target.account.providerAccountId,
            provider: target.account.provider as SocialProvider,
            name: target.account.name,
            handle: target.account.handle,
            accessToken: target.account.accessToken,
            refreshToken: target.account.refreshToken,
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
    }

    return NextResponse.json({ success: true, data: post });
  } catch (error: any) {
    console.error("Failed to create social post:", error);
    return NextResponse.json({ error: error.message || "Failed to create post" }, { status: 500 });
  }
}
