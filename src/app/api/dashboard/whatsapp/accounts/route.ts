import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { encryptToken, decryptToken, maskToken } from "@/lib/crypto";
import { MetaWhatsAppCloudService } from "@/lib/whatsapp/meta-cloud";

export async function GET() {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const accounts = await prisma.whatsAppAccount.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      include: {
        _count: {
          select: { campaigns: true, templates: true },
        },
      },
    });

    const sanitized = accounts.map((acc) => ({
      id: acc.id,
      workspaceId: acc.workspaceId,
      phoneNumber: acc.phoneNumber,
      senderName: acc.senderName,
      businessName: acc.businessName,
      provider: acc.provider,
      wabaId: acc.wabaId,
      phoneNumberId: acc.phoneNumberId,
      qualityRating: acc.qualityRating,
      connectionMethod: acc.connectionMethod,
      isDefault: acc.isDefault,
      status: acc.status,
      hasAccessToken: Boolean(acc.accessToken),
      maskedToken: maskToken(acc.accessToken),
      tokenExpiresAt: acc.tokenExpiresAt,
      createdAt: acc.createdAt,
      updatedAt: acc.updatedAt,
      _count: acc._count,
    }));

    return NextResponse.json({
      success: true,
      data: sanitized,
      metaConfig: {
        metaAppConfigured: Boolean(process.env.META_APP_ID && process.env.META_APP_SECRET),
        metaAppId: process.env.META_APP_ID || null,
        embeddedConfigId: process.env.NEXT_PUBLIC_WHATSAPP_EMBEDDED_CONFIG_ID || null,
      },
    });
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
    const {
      action,
      id,
      phoneNumberId,
      wabaId,
      accessToken,
      senderName,
      isDefault = true,
    } = body;
    const workspaceId = auth.workspace.id;

    if (action === "set_default") {
      if (!id) {
        return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
      }
      const existing = await prisma.whatsAppAccount.findFirst({
        where: { id, workspaceId },
      });
      if (!existing) {
        return NextResponse.json({ error: "Account not found" }, { status: 404 });
      }
      await prisma.whatsAppAccount.updateMany({
        where: { workspaceId },
        data: { isDefault: false },
      });
      const updated = await prisma.whatsAppAccount.update({
        where: { id },
        data: { isDefault: true },
      });
      return NextResponse.json({ success: true, data: { ...updated, accessToken: undefined } });
    }

    if (action === "verify_account") {
      if (!id) {
        return NextResponse.json({ error: "Account ID is required" }, { status: 400 });
      }
      const existing = await prisma.whatsAppAccount.findFirst({
        where: { id, workspaceId },
      });
      if (!existing || !existing.phoneNumberId || !existing.accessToken) {
        return NextResponse.json(
          { error: "Account is missing Meta Phone Number ID or Access Token" },
          { status: 400 }
        );
      }
      const token = decryptToken(existing.accessToken);
      if (!token) {
        return NextResponse.json({ error: "Unable to decrypt stored access token" }, { status: 400 });
      }
      const check = await MetaWhatsAppCloudService.verifyPhoneNumber({
        phoneNumberId: existing.phoneNumberId,
        wabaId: existing.wabaId || undefined,
        accessToken: token,
      });
      if (!check.success) {
        await prisma.whatsAppAccount.update({
          where: { id },
          data: { status: "ERROR" },
        });
        return NextResponse.json({ error: check.error || "Verification failed" }, { status: 400 });
      }
      const updated = await prisma.whatsAppAccount.update({
        where: { id },
        data: {
          status: "ACTIVE",
          phoneNumber: check.phoneInfo?.display_phone_number || existing.phoneNumber,
          senderName: check.phoneInfo?.verified_name || existing.senderName,
          qualityRating: check.phoneInfo?.quality_rating || existing.qualityRating,
          businessName: check.wabaInfo?.name || existing.businessName,
        },
      });
      return NextResponse.json({
        success: true,
        data: { ...updated, accessToken: undefined, maskedToken: maskToken(updated.accessToken) },
      });
    }

    // Default: connect & live-verify workspace's own Meta Cloud API credentials
    if (!phoneNumberId || !accessToken) {
      return NextResponse.json(
        { error: "Meta Phone Number ID and Access Token are required to connect." },
        { status: 400 }
      );
    }

    const verification = await MetaWhatsAppCloudService.verifyPhoneNumber({
      phoneNumberId: String(phoneNumberId).trim(),
      wabaId: wabaId ? String(wabaId).trim() : undefined,
      accessToken: String(accessToken).trim(),
    });

    if (!verification.success || !verification.phoneInfo) {
      return NextResponse.json(
        {
          error:
            verification.error ||
            "Meta rejected these credentials. Verify your Phone Number ID and Access Token.",
        },
        { status: 400 }
      );
    }

    if (wabaId) {
      await MetaWhatsAppCloudService.registerAndSubscribe({
        wabaId: String(wabaId).trim(),
        phoneNumberId: String(phoneNumberId).trim(),
        accessToken: String(accessToken).trim(),
      }).catch(() => {});
    }

    const displayPhone =
      verification.phoneInfo.display_phone_number ||
      `+${String(phoneNumberId).trim()}`;
    const verifiedName =
      senderName?.trim() ||
      verification.phoneInfo.verified_name ||
      "WhatsApp Business";

    const existingCount = await prisma.whatsAppAccount.count({ where: { workspaceId } });
    const shouldBeDefault = Boolean(isDefault) || existingCount === 0;
    if (shouldBeDefault) {
      await prisma.whatsAppAccount.updateMany({
        where: { workspaceId },
        data: { isDefault: false },
      });
    }

    const encryptedToken = encryptToken(String(accessToken).trim());

    const account = await prisma.whatsAppAccount.upsert({
      where: {
        workspaceId_phoneNumber: {
          workspaceId,
          phoneNumber: displayPhone,
        },
      },
      update: {
        senderName: verifiedName,
        businessName: verification.wabaInfo?.name || verifiedName,
        provider: "META_CLOUD",
        wabaId: wabaId ? String(wabaId).trim() : null,
        phoneNumberId: String(phoneNumberId).trim(),
        accessToken: encryptedToken,
        qualityRating: verification.phoneInfo.quality_rating || "GREEN",
        connectionMethod: "MANUAL",
        isDefault: shouldBeDefault,
        status: "ACTIVE",
      },
      create: {
        workspaceId,
        phoneNumber: displayPhone,
        senderName: verifiedName,
        businessName: verification.wabaInfo?.name || verifiedName,
        provider: "META_CLOUD",
        wabaId: wabaId ? String(wabaId).trim() : null,
        phoneNumberId: String(phoneNumberId).trim(),
        accessToken: encryptedToken,
        qualityRating: verification.phoneInfo.quality_rating || "GREEN",
        connectionMethod: "MANUAL",
        isDefault: shouldBeDefault,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...account,
        accessToken: undefined,
        hasAccessToken: true,
        maskedToken: maskToken(account.accessToken),
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to connect WhatsApp account" },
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
      { error: error.message || "Failed to disconnect WhatsApp account" },
      { status: 500 }
    );
  }
}
