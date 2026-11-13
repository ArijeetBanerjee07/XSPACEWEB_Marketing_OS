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

    return NextResponse.json({ data: accounts });
  } catch (error: any) {
    console.error("Failed to fetch social accounts:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch accounts" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { action, provider, name, handle, avatarUrl } = body;

    // Quick seed demo accounts for the workspace
    if (action === "seed_defaults") {
      const defaultProfiles = [
        {
          provider: "LINKEDIN",
          providerAccountId: "li_org_928174",
          name: `${auth.workspace.name} (Company Page)`,
          handle: auth.workspace.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
          avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80",
          status: "ACTIVE",
        },
        {
          provider: "TWITTER",
          providerAccountId: "x_usr_1847192",
          name: `${auth.workspace.name} Official`,
          handle: `@${auth.workspace.name.toLowerCase().replace(/[^a-z0-9]/g, "")}_hq`,
          avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
          status: "ACTIVE",
        },
        {
          provider: "FACEBOOK",
          providerAccountId: "fb_pg_662819",
          name: `${auth.workspace.name} Brand Page`,
          handle: `${auth.workspace.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.fb`,
          avatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80",
          status: "ACTIVE",
        },
        {
          provider: "INSTAGRAM",
          providerAccountId: "ig_biz_883011",
          name: `${auth.workspace.name} Visuals`,
          handle: `@${auth.workspace.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.daily`,
          avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
          status: "ACTIVE",
        },
      ];

      for (const p of defaultProfiles) {
        await prisma.socialAccount.upsert({
          where: {
            workspaceId_provider_providerAccountId: {
              workspaceId: auth.workspace.id,
              provider: p.provider,
              providerAccountId: p.providerAccountId,
            },
          },
          update: {
            name: p.name,
            handle: p.handle,
            avatarUrl: p.avatarUrl,
            status: "ACTIVE",
          },
          create: {
            workspaceId: auth.workspace.id,
            provider: p.provider,
            providerAccountId: p.providerAccountId,
            name: p.name,
            handle: p.handle,
            avatarUrl: p.avatarUrl,
            status: "ACTIVE",
          },
        });
      }

      const updated = await prisma.socialAccount.findMany({
        where: { workspaceId: auth.workspace.id },
      });
      return NextResponse.json({ success: true, data: updated });
    }

    if (!provider || !name) {
      return NextResponse.json({ error: "Provider and account name are required" }, { status: 400 });
    }

    const newAccount = await prisma.socialAccount.create({
      data: {
        workspaceId: auth.workspace.id,
        provider,
        providerAccountId: `manual_${Date.now()}`,
        name,
        handle: handle || name.toLowerCase().replace(/\s+/g, ""),
        avatarUrl: avatarUrl || null,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ success: true, data: newAccount });
  } catch (error: any) {
    console.error("Failed to connect account:", error);
    return NextResponse.json({ error: error.message || "Failed to connect account" }, { status: 500 });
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
    return NextResponse.json({ error: error.message || "Failed to disconnect account" }, { status: 500 });
  }
}
