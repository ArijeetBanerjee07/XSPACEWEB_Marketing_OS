import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accounts = await prisma.whatsAppAccount.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { campaigns: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: accounts });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch WhatsApp accounts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action, phoneNumber, senderName } = body;
    const workspaceId = auth.workspace.id;

    if (action === "seed_defaults") {
      const all = await prisma.whatsAppAccount.findMany({
        where: { workspaceId },
      });
      return NextResponse.json({ success: true, data: all });
    }

    if (!phoneNumber) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    const account = await prisma.whatsAppAccount.upsert({
      where: {
        workspaceId_phoneNumber: {
          workspaceId,
          phoneNumber,
        },
      },
      update: {
        senderName: senderName || "NexaReach Business",
        status: "ACTIVE",
      },
      create: {
        workspaceId,
        phoneNumber,
        senderName: senderName || "NexaReach Business",
        provider: "FAST2SMS",
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ success: true, data: account });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to save WhatsApp account" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
    }

    await prisma.whatsAppAccount.deleteMany({
      where: { id, workspaceId: auth.workspace.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete WhatsApp account" },
      { status: 500 }
    );
  }
}
