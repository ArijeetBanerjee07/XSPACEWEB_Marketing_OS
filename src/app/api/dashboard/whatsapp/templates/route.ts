import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";
import { MetaWhatsAppCloudService } from "@/lib/whatsapp/meta-cloud";
import {
  validateMetaWhatsAppTemplate,
  formatWhatsAppTemplateName,
  extractTemplateVariables,
} from "@/lib/whatsapp/template-validator";

const STARTER_TEMPLATES = [
  {
    name: "hello_world",
    category: "UTILITY",
    language: "en_US",
    headerType: "TEXT",
    headerText: "Hello World",
    body: "Welcome and congratulations!! This message demonstrates your ability to send a WhatsApp message notification from the Cloud API, hosted by Meta. Thank you for taking the time to test with us.",
    footerText: "WhatsApp Business Platform sample message",
    sampleValues: [],
    status: "APPROVED",
  },
  {
    name: "welcome_offer_v1",
    category: "MARKETING",
    language: "en_US",
    headerType: "NONE",
    body: "Hi {{1}}, welcome to our community! Use exclusive code {{2}} to save on your next campaign at {{3}} today.",
    footerText: "Reply STOP to opt out",
    sampleValues: ["Priya", "WELCOME25", "https://nexareach.io"],
    status: "DRAFT",
  },
  {
    name: "order_shipping_update",
    category: "UTILITY",
    language: "en_US",
    headerType: "NONE",
    body: "Hello {{1}}, your order {{2}} has been shipped and is scheduled for delivery on {{3}}. Thank you for your business.",
    footerText: "Automated order notification",
    sampleValues: ["Arjun Mehta", "#ORD-84920", "December 5"],
    status: "DRAFT",
  },
  {
    name: "account_otp_verification",
    category: "AUTHENTICATION",
    language: "en_US",
    headerType: "NONE",
    body: "Your security verification code is {{1}}. This code expires in 10 minutes. Please do not share it with anyone.",
    footerText: "Security alert",
    sampleValues: ["482910"],
    status: "DRAFT",
  },
];

async function getWorkspaceMetaAccount(workspaceId: string, accountId?: string | null) {
  if (accountId) {
    return prisma.whatsAppAccount.findFirst({
      where: { id: accountId, workspaceId, status: "ACTIVE" },
    });
  }
  return prisma.whatsAppAccount.findFirst({
    where: { workspaceId, status: "ACTIVE" },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

export async function GET() {
  try {
    const auth = await getAuthContext();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const templates = await prisma.whatsAppTemplate.findMany({
      where: { workspaceId: auth.workspace.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: templates });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch WhatsApp templates" },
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
      accountId,
      name,
      category,
      language = "en_US",
      headerType = "NONE",
      headerText,
      headerMediaUrl,
      body: templateBody,
      footerText,
      buttons,
      sampleValues = [],
      submitToMeta = false,
    } = body;
    const workspaceId = auth.workspace.id;

    // 1. Sync live templates from workspace's connected Meta WABA
    if (action === "sync_meta") {
      const account = await getWorkspaceMetaAccount(workspaceId, accountId);
      if (!account || !account.wabaId || !account.accessToken) {
        return NextResponse.json(
          {
            error:
              "No active WhatsApp account with a Meta WABA ID & Access Token is connected for this workspace.",
          },
          { status: 400 }
        );
      }

      const token = decryptToken(account.accessToken);
      if (!token) {
        return NextResponse.json({ error: "Unable to decrypt account access token." }, { status: 400 });
      }

      const metaRes = await MetaWhatsAppCloudService.listTemplates({
        wabaId: account.wabaId,
        accessToken: token,
      });

      if (!metaRes.success) {
        return NextResponse.json(
          { error: metaRes.error || "Failed to fetch templates from Meta Graph API." },
          { status: 400 }
        );
      }

      let syncedCount = 0;
      const syncedNames = new Set<string>();

      for (const mt of metaRes.templates) {
        syncedNames.add(mt.name);
        const bodyComp = mt.components?.find((c) => c.type === "BODY");
        const headerComp = mt.components?.find((c) => c.type === "HEADER");
        const footerComp = mt.components?.find((c) => c.type === "FOOTER");
        const buttonsComp = mt.components?.find((c) => c.type === "BUTTONS");
        const bodyText = bodyComp?.text || "(Media / Interactive template)";
        let samples: string[] = bodyComp?.example?.body_text?.[0] || [];
        if (samples.length === 0 && bodyComp?.text) {
          const vars = extractTemplateVariables(bodyComp.text);
          if (vars.length > 0) {
            samples = vars.map((n) => `Value ${n}`);
          }
        }

        const cleanRejectionReason =
          mt.rejected_reason && mt.rejected_reason !== "NONE" ? mt.rejected_reason : null;

        await prisma.whatsAppTemplate.upsert({
          where: {
            workspaceId_name: {
              workspaceId,
              name: mt.name,
            },
          },
          update: {
            accountId: account.id,
            providerTemplateId: mt.id,
            category: mt.category || "MARKETING",
            language: mt.language || "en_US",
            headerType: headerComp?.format || (headerComp ? "TEXT" : "NONE"),
            headerText: headerComp?.text || null,
            body: bodyText,
            footerText: footerComp?.text || null,
            buttons: buttonsComp?.buttons ? (buttonsComp.buttons as any) : undefined,
            sampleValues: samples,
            status: mt.status || "APPROVED",
            rejectionReason: cleanRejectionReason,
          },
          create: {
            workspaceId,
            accountId: account.id,
            name: mt.name,
            providerTemplateId: mt.id,
            category: mt.category || "MARKETING",
            language: mt.language || "en_US",
            headerType: headerComp?.format || (headerComp ? "TEXT" : "NONE"),
            headerText: headerComp?.text || null,
            body: bodyText,
            footerText: footerComp?.text || null,
            buttons: buttonsComp?.buttons ? (buttonsComp.buttons as any) : undefined,
            sampleValues: samples,
            status: mt.status || "APPROVED",
            rejectionReason: cleanRejectionReason,
          },
        });
        syncedCount++;
      }

      // Demote legacy un-synced templates that do not exist on Meta so they cannot be falsely marked APPROVED
      await prisma.whatsAppTemplate.updateMany({
        where: {
          workspaceId,
          providerTemplateId: null,
          status: "APPROVED",
          name: { notIn: Array.from(syncedNames) },
        },
        data: { status: "DRAFT" },
      });

      const all = await prisma.whatsAppTemplate.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({
        success: true,
        syncedCount,
        data: all,
      });
    }

    // 2. Seed Meta-compliant starter templates
    if (action === "seed_defaults") {
      for (const t of STARTER_TEMPLATES) {
        await prisma.whatsAppTemplate.upsert({
          where: {
            workspaceId_name: {
              workspaceId,
              name: t.name,
            },
          },
          update: {},
          create: {
            workspaceId,
            name: t.name,
            category: t.category,
            language: t.language,
            headerType: t.headerType,
            headerText: (t as any).headerText || null,
            body: t.body,
            footerText: t.footerText,
            sampleValues: t.sampleValues,
            status: t.status,
          },
        });
      }

      const all = await prisma.whatsAppTemplate.findMany({
        where: { workspaceId },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ success: true, data: all });
    }

    // 3. Submit an existing local template to Meta for review
    if (action === "submit_to_meta") {
      if (!id) {
        return NextResponse.json({ error: "Template ID is required" }, { status: 400 });
      }
      const existing = await prisma.whatsAppTemplate.findFirst({
        where: { id, workspaceId },
      });
      if (!existing) {
        return NextResponse.json({ error: "Template not found" }, { status: 404 });
      }

      const validation = validateMetaWhatsAppTemplate({
        name: existing.name,
        category: existing.category,
        language: existing.language,
        headerType: existing.headerType,
        headerText: existing.headerText,
        headerMediaUrl: existing.headerMediaUrl,
        body: existing.body,
        footerText: existing.footerText,
        buttons: (existing.buttons as any) || [],
        sampleValues: existing.sampleValues,
      });

      if (!validation.valid) {
        return NextResponse.json(
          { error: validation.errors[0], errors: validation.errors, warnings: validation.warnings },
          { status: 400 }
        );
      }

      const account = await getWorkspaceMetaAccount(workspaceId, accountId || existing.accountId);
      if (!account || !account.wabaId || !account.accessToken) {
        return NextResponse.json(
          { error: "Connect a WhatsApp account with WABA ID & Access Token before submitting templates to Meta." },
          { status: 400 }
        );
      }
      const token = decryptToken(account.accessToken);
      if (!token) {
        return NextResponse.json({ error: "Unable to decrypt account access token." }, { status: 400 });
      }

      const metaRes = await MetaWhatsAppCloudService.submitTemplate({
        wabaId: account.wabaId,
        accessToken: token,
        name: validation.formattedName,
        category: existing.category as any,
        language: existing.language,
        headerType: existing.headerType,
        headerText: existing.headerText,
        body: existing.body,
        footerText: existing.footerText,
        sampleValues: existing.sampleValues,
        buttons: (existing.buttons as any) || undefined,
      });

      if (!metaRes.success) {
        return NextResponse.json(
          { error: metaRes.error || "Meta rejected template submission." },
          { status: 400 }
        );
      }

      const updated = await prisma.whatsAppTemplate.update({
        where: { id: existing.id },
        data: {
          accountId: account.id,
          providerTemplateId: metaRes.id,
          status: metaRes.status || "PENDING",
          rejectionReason: null,
        },
      });

      return NextResponse.json({
        success: true,
        data: updated,
        warnings: validation.warnings,
      });
    }

    // 4. Create / Update template (with full Meta Rule Validation + optional immediate Meta submission)
    const validation = validateMetaWhatsAppTemplate({
      name: name || "",
      category: category || "MARKETING",
      language,
      headerType,
      headerText,
      headerMediaUrl,
      body: templateBody || "",
      footerText,
      buttons,
      sampleValues,
    });

    if (!validation.valid) {
      return NextResponse.json(
        {
          error: validation.errors[0],
          errors: validation.errors,
          warnings: validation.warnings,
        },
        { status: 400 }
      );
    }

    const formattedName = formatWhatsAppTemplateName(validation.formattedName);
    let providerTemplateId: string | null = null;
    let initialStatus = "DRAFT";
    let linkedAccountId: string | null = null;

    if (submitToMeta) {
      const account = await getWorkspaceMetaAccount(workspaceId, accountId);
      if (!account || !account.wabaId || !account.accessToken) {
        return NextResponse.json(
          {
            error:
              "Connect a Meta WhatsApp Business Account (with WABA ID & Access Token) before submitting directly to Meta.",
          },
          { status: 400 }
        );
      }
      const token = decryptToken(account.accessToken);
      if (!token) {
        return NextResponse.json({ error: "Unable to decrypt account access token." }, { status: 400 });
      }

      const metaRes = await MetaWhatsAppCloudService.submitTemplate({
        wabaId: account.wabaId,
        accessToken: token,
        name: formattedName,
        category: (category || "MARKETING").toUpperCase() as any,
        language,
        headerType,
        headerText,
        body: templateBody.trim(),
        footerText,
        sampleValues,
        buttons,
      });

      if (!metaRes.success) {
        return NextResponse.json(
          { error: metaRes.error || "Meta rejected template submission." },
          { status: 400 }
        );
      }
      providerTemplateId = metaRes.id || null;
      initialStatus = metaRes.status || "PENDING";
      linkedAccountId = account.id;
    }

    const template = await prisma.whatsAppTemplate.upsert({
      where: {
        workspaceId_name: {
          workspaceId,
          name: formattedName,
        },
      },
      update: {
        accountId: linkedAccountId || undefined,
        providerTemplateId: providerTemplateId || undefined,
        category: (category || "MARKETING").toUpperCase(),
        language,
        headerType: (headerType || "NONE").toUpperCase(),
        headerText: headerText?.trim() || null,
        headerMediaUrl: headerMediaUrl?.trim() || null,
        body: templateBody.trim(),
        footerText: footerText?.trim() || null,
        buttons: buttons || undefined,
        sampleValues: sampleValues || [],
        status: submitToMeta ? initialStatus : "DRAFT",
        rejectionReason: null,
      },
      create: {
        workspaceId,
        accountId: linkedAccountId,
        name: formattedName,
        providerTemplateId,
        category: (category || "MARKETING").toUpperCase(),
        language,
        headerType: (headerType || "NONE").toUpperCase(),
        headerText: headerText?.trim() || null,
        headerMediaUrl: headerMediaUrl?.trim() || null,
        body: templateBody.trim(),
        footerText: footerText?.trim() || null,
        buttons: buttons || undefined,
        sampleValues: sampleValues || [],
        status: initialStatus,
      },
    });

    return NextResponse.json({
      success: true,
      data: template,
      warnings: validation.warnings,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to save WhatsApp template" },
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
      return NextResponse.json({ error: "Template ID is required" }, { status: 400 });
    }

    await prisma.whatsAppTemplate.deleteMany({
      where: { id, workspaceId: auth.workspace.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete WhatsApp template" },
      { status: 500 }
    );
  }
}
