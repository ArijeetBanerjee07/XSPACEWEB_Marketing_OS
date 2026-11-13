import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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
    const body = await request.json().catch(() => ({}));
    const { action = "APPROVE", rejectionReason } = body;

    const post = await prisma.socialPost.findFirst({
      where: { id, workspaceId: auth.workspace.id },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (action === "REJECT") {
      const updated = await prisma.socialPost.update({
        where: { id: post.id },
        data: {
          status: "DRAFT",
          rejectionReason: rejectionReason || "Rejected by reviewer",
        },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    // Approve: if scheduledAt is present, mark as SCHEDULED; else APPROVED
    const newStatus = post.scheduledAt ? "SCHEDULED" : "APPROVED";

    const updated = await prisma.socialPost.update({
      where: { id: post.id },
      data: {
        status: newStatus,
        approvedByUserId: auth.user.id,
        approvedAt: new Date(),
        rejectionReason: null,
      },
      include: {
        targets: { include: { account: true } },
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error("Approval error:", error);
    return NextResponse.json({ error: error.message || "Failed to process approval" }, { status: 500 });
  }
}
